terraform {
  required_version = ">= 1.7.0"
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_pubsub_topic" "accounting_events" {
  name = "accounting-events"
}

resource "google_pubsub_topic" "campaign_events" {
  name = "campaign-events"
}
