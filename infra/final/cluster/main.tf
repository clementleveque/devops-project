
terraform {
  required_version = ">= 1.4"
}

variable "cluster_name" {
  type    = string
  default = "final-iac"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.cluster_name))
    error_message = "Invalid cluster name."
  }
}

resource "terraform_data" "cluster" {
  input = var.cluster_name

  triggers_replace = [var.cluster_name]

  provisioner "local-exec" {
    command = "kind create cluster --name ${self.input} --wait 120s"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "kind delete cluster --name ${self.input}"
  }
}

output "cluster_name" {
  value = var.cluster_name
}

output "kube_context" {
  value = "kind-${var.cluster_name}"
}
