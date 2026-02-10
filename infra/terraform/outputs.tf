output "accounting_topic" {
  value = google_pubsub_topic.accounting_events.name
}

output "campaign_topic" {
  value = google_pubsub_topic.campaign_events.name
}
