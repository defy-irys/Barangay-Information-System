terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = ">= 5.0, < 6.0"
    }
  }
}

variable "cloudflare_zone_id" {
  description = "Cloudflare zone ID for the production BIS hostname."
  type        = string
}

resource "cloudflare_ruleset" "managed_waf" {
  zone_id     = var.cloudflare_zone_id
  name        = "BIS managed WAF"
  description = "Cloudflare managed and OWASP WAF rules for the BIS zone."
  kind        = "zone"
  phase       = "http_request_firewall_managed"

  rules = [
    {
      ref         = "execute_cloudflare_managed_ruleset"
      description = "Execute Cloudflare Managed Ruleset"
      expression  = "true"
      action      = "execute"
      action_parameters = {
        id = "efb7b8c949ac4650a09736fc376e9aee"
      }
    },
    {
      ref         = "execute_cloudflare_owasp_core_ruleset"
      description = "Execute Cloudflare OWASP Core Ruleset"
      expression  = "true"
      action      = "execute"
      action_parameters = {
        id = "4814384a9e5d4991b9815dcfc25d2f1f"
      }
    },
  ]
}

resource "cloudflare_ruleset" "authentication_rate_limit" {
  zone_id     = var.cloudflare_zone_id
  name        = "BIS authentication rate limit"
  description = "Limit repeated sign-in and authentication callback requests."
  kind        = "zone"
  phase       = "http_ratelimit"

  rules = [
    {
      ref         = "rate_limit_authentication_by_ip"
      description = "Limit repeated authentication requests from one IP."
      expression  = "(http.request.uri.path matches \"^/api/auth/(signin|callback)/\")"
      action      = "block"
      ratelimit = {
        characteristics     = ["cf.colo.id", "ip.src", "http.request.uri.path"]
        period              = 60
        requests_per_period = 20
        mitigation_timeout  = 60
      }
    },
  ]
}
