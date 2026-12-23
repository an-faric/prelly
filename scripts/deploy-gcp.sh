#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
terraform -chdir=infra/gcp init -backend=false
terraform -chdir=infra/gcp fmt -check
terraform -chdir=infra/gcp validate
if [[ ${1:-validate} == validate ]]; then exit 0; fi
: "${GCP_PROJECT_ID:?Indica el proyecto}"
read -rp "Confirma el proyecto y su facturación escribiendo $GCP_PROJECT_ID FACTURACION: " approved
[[ $approved == "$GCP_PROJECT_ID FACTURACION" ]] || exit 1
export TF_VAR_project_id="$GCP_PROJECT_ID"
case "$1" in
  bootstrap) terraform -chdir=infra/gcp apply -target=google_artifact_registry_repository.repo -target=google_secret_manager_secret.app ;;
  apply) terraform -chdir=infra/gcp apply ;;
  build|deploy) gcloud builds submit --project="$GCP_PROJECT_ID" --config=cloudbuild.yaml --substitutions="COMMIT_SHA=$(git rev-parse HEAD),_MODE=$1,_REGION=${TF_VAR_region:-europe-southwest1}" . ;;
  *) exit 2 ;;
esac
