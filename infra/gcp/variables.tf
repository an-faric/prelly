variable "project_id" { type = string }
variable "region" {
  type    = string
  default = "europe-southwest1"
}
variable "image" {
  type        = string
  description = "Immutable application image URL in Artifact Registry"
}
variable "oauth_client_id" { type = string }
variable "authorized_domains" { type = list(string) }
