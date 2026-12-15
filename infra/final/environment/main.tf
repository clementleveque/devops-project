
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.30"
    }
  }
}

variable "kube_context" {
  type    = string
  default = "kind-final-iac"
}

variable "namespace" {
  type    = string
  default = "final-dev"
}

provider "kubernetes" {
  config_path    = pathexpand("~/.kube/config")
  config_context = var.kube_context
}

resource "kubernetes_namespace_v1" "environment" {
  metadata {
    name = var.namespace

    labels = {
      project    = "devops-final"
      managed-by = "terraform"
      purpose    = "preview"
    }
  }
}

resource "kubernetes_config_map_v1" "postgres_init" {
  metadata {
    name      = "postgres-init"
    namespace = kubernetes_namespace_v1.environment.metadata[0].name
  }

  data = {
    "init.sql" = file("${path.module}/../../../db/init.sql")
  }
}

output "namespace" {
  value = kubernetes_namespace_v1.environment.metadata[0].name
}

output "kube_context" {
  value = var.kube_context
}
