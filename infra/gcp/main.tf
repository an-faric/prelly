resource "google_project_service" "api" {
  for_each           = toset(["run", "firestore", "identitytoolkit", "secretmanager", "cloudscheduler", "artifactregistry", "cloudbuild", "logging", "firebaserules", "iam"])
  service            = "${each.key}.googleapis.com"
  disable_on_destroy = false
}
resource "google_artifact_registry_repository" "repo" {
  location      = var.region
  repository_id = "repo-211-once-metros"
  format        = "DOCKER"
  depends_on    = [google_project_service.api]
}
resource "google_firestore_database" "db" {
  name                    = "(default)"
  location_id             = var.region
  type                    = "FIRESTORE_NATIVE"
  delete_protection_state = "DELETE_PROTECTION_ENABLED"
  depends_on              = [google_project_service.api]
}
resource "google_firestore_index" "index" {
  for_each   = { for i in jsondecode(file("${path.module}/../../firestore.indexes.json")).indexes : i.collectionGroup => i.fields }
  database   = google_firestore_database.db.name
  collection = each.key
  dynamic "fields" {
    for_each = each.value
    content {
      field_path = fields.value.fieldPath
      order      = fields.value.order
    }
  }
}
resource "google_firebaserules_ruleset" "deny" {
  source {
    files {
      name    = "firestore.rules"
      content = file("${path.module}/../../firestore.rules")
    }
  }
  depends_on = [google_firestore_database.db]
}
resource "google_firebaserules_release" "deny" {
  name         = "cloud.firestore"
  ruleset_name = google_firebaserules_ruleset.deny.name
}
resource "google_identity_platform_config" "identity" {
  authorized_domains = concat(var.authorized_domains, ["${var.project_id}.firebaseapp.com"])
  sign_in {
    anonymous { enabled = true }
  }
  depends_on = [google_project_service.api]
}
resource "google_secret_manager_secret" "app" {
  for_each  = toset(["idp-api-key", "google-oauth-client-secret"])
  secret_id = each.key
  replication {
    auto {}
  }
  depends_on = [google_project_service.api]
}
data "google_secret_manager_secret_version" "oauth" {
  secret = google_secret_manager_secret.app["google-oauth-client-secret"].secret_id
}
resource "google_identity_platform_default_supported_idp_config" "google" {
  enabled       = true
  idp_id        = "google.com"
  client_id     = var.oauth_client_id
  client_secret = data.google_secret_manager_secret_version.oauth.secret_data
  depends_on    = [google_identity_platform_config.identity]
}
resource "google_service_account" "runtime" {
  account_id = "sa-211-runtime"
  depends_on = [google_project_service.api]
}
resource "google_service_account" "scheduler" {
  account_id = "sa-211-scheduler"
  depends_on = [google_project_service.api]
}
resource "google_project_iam_member" "runtime" {
  for_each = toset(["datastore.user", "firebaseauth.admin", "logging.logWriter"])
  project  = var.project_id
  role     = "roles/${each.key}"
  member   = "serviceAccount:${google_service_account.runtime.email}"
}
resource "google_secret_manager_secret_iam_member" "reader" {
  secret_id = google_secret_manager_secret.app["idp-api-key"].id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}
data "google_project" "project" { project_id = var.project_id }
resource "google_cloud_run_v2_service" "app" {
  name       = "once-metros-211"
  location   = var.region
  ingress    = "INGRESS_TRAFFIC_ALL"
  depends_on = [google_project_iam_member.runtime, google_secret_manager_secret_iam_member.reader, google_firebaserules_release.deny, google_identity_platform_default_supported_idp_config.google]
  template {
    service_account = google_service_account.runtime.email
    scaling {
      min_instance_count = 0
      max_instance_count = 20
    }
    max_instance_request_concurrency = 80
    containers {
      image = var.image
      ports { container_port = 8080 }
      resources { limits = { cpu = "1", memory = "512Mi" } }
      dynamic "env" {
        for_each = { GOOGLE_CLOUD_PROJECT = var.project_id, NEXT_PUBLIC_IDP_AUTH_DOMAIN = "${var.project_id}.firebaseapp.com", CRON_SERVICE_ACCOUNT_EMAIL = google_service_account.scheduler.email, CLOUD_RUN_SERVICE_URL = "https://once-metros-211-${data.google_project.project.number}.${var.region}.run.app" }
        content {
          name  = env.key
          value = env.value
        }
      }
      env {
        name = "NEXT_PUBLIC_IDP_API_KEY"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.app["idp-api-key"].secret_id
            version = "latest"
          }
        }
      }
      startup_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
        period_seconds    = 10
        failure_threshold = 12
      }
      liveness_probe {
        http_get {
          path = "/api/health"
          port = 8080
        }
      }
    }
  }
}
resource "google_cloud_run_v2_service_iam_member" "invoker" {
  for_each = { public = "allUsers", cron = "serviceAccount:${google_service_account.scheduler.email}" }
  location = var.region
  name     = google_cloud_run_v2_service.app.name
  role     = "roles/run.invoker"
  member   = each.value
}
resource "google_cloud_scheduler_job" "daily" {
  name      = "publish-daily-211-utc"
  region    = var.region
  schedule  = "0 0 * * *"
  time_zone = "Etc/UTC"
  retry_config {
    retry_count          = 3
    min_backoff_duration = "5s"
  }
  http_target {
    http_method = "POST"
    uri         = "${google_cloud_run_v2_service.app.uri}/api/internal/cron/publish-daily"
    body        = base64encode("{}")
    headers     = { "Content-Type" = "application/json" }
    oidc_token {
      service_account_email = google_service_account.scheduler.email
      audience              = "https://once-metros-211-${data.google_project.project.number}.${var.region}.run.app"
    }
  }
  depends_on = [google_cloud_run_v2_service_iam_member.invoker]
}
