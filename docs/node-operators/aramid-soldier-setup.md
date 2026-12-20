---
sidebar_position: 1
---

# Aramid Soldier Setup

Aramid Bridge is a multisignature bridge. Its **soldiers** are the signatories of the multisig: each soldier watches the chains
with its own nodes, verifies every transfer independently and co-signs a release only when its own checks pass. A release needs
the signatures of a threshold of soldiers.

## Components

Each soldier runs:

- an **Aramid relay node** (algod) and an **Aramid indexer**: the soldiers exchange their messages as transactions on the Aramid
  chain and read them through the indexer;
- a **public participation node**, which helps secure the Aramid chain;
- the **Aramid soldier app** with its Redis database.

In addition, a soldier needs its own access to every chain the bridge serves: an archival algod node and an indexer per AVM chain,
and an RPC endpoint per EVM chain. Use providers that differ from the other soldiers' where you can: two soldiers that trust the
same provider can be shown the same false data.

If you are interested in becoming an Aramid Soldier, contact the team through the [Support](/docs/support) page.

## Kubernetes and Helm

All components run in Kubernetes and are installed with Helm charts. Install `kubectl` and Helm by following the
[official Helm installation guide](https://helm.sh/docs/intro/install/), then add the chart repository:

```bash
helm repo add biatec-repo https://scholtz.github.io/AlgorandNodes/helm/
helm repo update
```

The charts are published and signed from the [AlgorandNodes repository](https://github.com/scholtz/AlgorandNodes/tree/main/helm).
Each chart has a `values.yaml` with its defaults; you write a small values file with your changes only. Every example below uses
the namespace `aramid`; `helm install --create-namespace` creates it on the first install.

**Storage.** The charts default to the storage class `linode-block-storage-retain`. On another provider, set the class of your
cluster in every volume of your values file, for example `gp2` on AWS. Use a class that retains its volumes when a claim is deleted.

**Review before you install.** `helm template` prints what a chart will create:

```bash
helm template biatec-repo/<chart> --values ./<chart>-values.yaml --namespace aramid
```

## Aramid relay node

The relay node bootstraps the Aramid chain, and the soldier app uses it to send its messages.

1. Create `aramid-relay-values.yaml` with your changes from the [default values](https://github.com/scholtz/AlgorandNodes/blob/main/helm/aramid-relay/values.yaml). For example:

   ```yaml
   pvcRoot:
     storageClassName: "gp2"

   deployment:
     resources:
       requests:
         memory: "1000Mi"
         cpu: "1000m"
       limits:
         memory: "16000Mi"
         cpu: "8000m"
   ```

2. Install, and later upgrade, the node:

   ```bash
   helm install aramid-relay biatec-repo/aramid-relay --values ./aramid-relay-values.yaml --namespace aramid --create-namespace
   helm upgrade aramid-relay biatec-repo/aramid-relay --values ./aramid-relay-values.yaml --namespace aramid
   ```

More: the [aramid-relay chart](https://github.com/scholtz/AlgorandNodes/tree/main/helm/aramid-relay) and the
[example installations](https://github.com/scholtz/AlgorandNodes/tree/main/kubernetes/algod-relay/aramid-relay).

## Aramid indexer

The indexer serves the lookups of the soldier app. The chart enables all query parameters of the indexer: the soldier needs them to
read the kill switch channel (an indexer with the default parameters makes the soldier sign nothing).

1. Create `aramid-indexer-values.yaml` with your changes from the [default values](https://github.com/scholtz/AlgorandNodes/blob/main/helm/aramid-indexer/values.yaml). For example:

   ```yaml
   pvcDB:
     storageClassName: "gp2"
     resources:
       requests:
         storage: 50Gi

   pvcConduit:
     storageClassName: "gp2"

   pvcFollowNode:
     storageClassName: "gp2"

   ingress:
     host: "aramid-indexer.example.com"
   ```

2. Install, and later upgrade, the indexer, then check that every pod runs:

   ```bash
   helm install aramid-indexer biatec-repo/aramid-indexer --values ./aramid-indexer-values.yaml --namespace aramid --create-namespace
   helm upgrade aramid-indexer biatec-repo/aramid-indexer --values ./aramid-indexer-values.yaml --namespace aramid
   kubectl get pods,services,ingresses -n aramid
   ```

More: the [aramid-indexer chart](https://github.com/scholtz/AlgorandNodes/tree/main/helm/aramid-indexer) and the
[example installations](https://github.com/scholtz/AlgorandNodes/tree/main/kubernetes/indexer/aramid-indexer).

## Public participation node

The public participation node lets anyone bring their account online and take part in the consensus of the Aramid chain.

1. Create `aramid-participation-values.yaml` with your changes from the [default values](https://github.com/scholtz/AlgorandNodes/blob/main/helm/aramid-participation/values.yaml). For example:

   ```yaml
   pvcParticipationNode:
     storageClassName: "gp2"

   ingressParticipationNode:
     host: "aramid-participation.example.com"
   ```

2. Install, and later upgrade, the node:

   ```bash
   helm install aramid-participation biatec-repo/aramid-participation --values ./aramid-participation-values.yaml --namespace aramid --create-namespace
   helm upgrade aramid-participation biatec-repo/aramid-participation --values ./aramid-participation-values.yaml --namespace aramid
   kubectl get pods,services,ingresses -n aramid
   ```

More: the [aramid-participation chart](https://github.com/scholtz/AlgorandNodes/tree/main/helm/aramid-participation).

## Aramid soldier app

The soldier app is installed with the [aramid-soldier chart](https://github.com/scholtz/AlgorandNodes/tree/main/helm/aramid-soldier),
whose README is the complete guide. The chart runs the soldier and its Redis database.

**The soldier holds your soldier keys.** Run it in a namespace of its own (here `aramid-soldier`), preferably on a cluster that holds
nothing else of value, and give access to that namespace to the soldier's operators only: whoever can read its Secrets, run
`kubectl exec` in its pod or start pods in its namespace can take the keys. One installation is one soldier: never run two
installations with the same keys.

### Configuration and secrets

The team gives you the application settings (`app.json`, including the kill switch settings, without which the soldier signs
nothing). You add your keys and endpoints. The chart reads everything from three Kubernetes Secrets that you create; nothing
secret goes into a values file:

| Secret | Holds |
|---|---|
| the soldier configuration | the files `app.json`, `data.json` (your keys and endpoints, encrypted with AES-256-GCM), `redis.json`, `ipfs.json` |
| the storage key | `SECURE_CONFIG_KEY`, the key that decrypts `data.json`, kept apart from the data it protects |
| the Redis password | the password of the soldier's Redis; the same password goes into the url in `redis.json` |

The chart README shows how to create them. Generate keys and passwords straight into files without a trailing newline
(`openssl rand -hex 32 | tr -d '\n' > file`; the soldier refuses a key with a newline), never type or paste them into a terminal or
a chat, and delete the plain files once the Secrets exist.

### Install

Every soldier release is identified by the **digest** of its image (`sha256:…`), which the team announces with the release; the
chart does not accept a tag. The chart is signed, and a published chart version never changes: install a named version and let Helm
verify its signature against the key of the chart repository (fingerprint `E6D15A976F5B000A8497C2CE59728E6A5703F520`):

```bash
curl -fsSL https://scholtz.github.io/AlgorandNodes/helm/pubkey.asc -o biatec-helm.asc
gpg --show-keys --with-fingerprint biatec-helm.asc       # check the fingerprint
gpg --dearmor < biatec-helm.asc > biatec-helm.gpg
```

Create `aramid-soldier-values.yaml`:

```yaml
image:
  digest: "sha256:<digest of the soldier release>"
config:
  existingSecret: soldier-env
secureConfigKey:
  existingSecret: soldier-secure-key
redis:
  auth:
    existingSecret: soldier-redis
  persistence:
    storageClassName: "gp2"
state:
  storageClassName: "gp2"
```

```bash
helm install soldier biatec-repo/aramid-soldier --version 1.0.0 --verify --keyring biatec-helm.gpg \
  --values ./aramid-soldier-values.yaml --namespace aramid-soldier
kubectl get pods -n aramid-soldier             # soldier-aramid-soldier-0 is READY 1/1 with 0 RESTARTS once it has started
kubectl logs soldier-aramid-soldier-0 -c soldier -n aramid-soldier --tail 100
```

Treat the logs as confidential: error messages of libraries can contain an endpoint url with its API key.

### Upgrade

When the team announces a new release, check its digest and roll it:

```bash
helm upgrade soldier biatec-repo/aramid-soldier --version 1.0.0 --verify --keyring biatec-helm.gpg \
  --namespace aramid-soldier --reset-then-reuse-values --set image.digest=sha256:<digest>
```

Keep the chart version you run unless the team announces a new one. The old soldier stops before the new one starts; never
force-delete the soldier pod while its node may still run it, or two soldiers could sign with your key. To go back, set the
previous digest; if the new soldier never became ready, also delete its pod once, without `--force`
(`kubectl delete pod soldier-aramid-soldier-0 -n aramid-soldier`), so that the previous version starts.

After a change of a Secret (for example a
configuration change the team asks you to approve), restart the soldier:

```bash
kubectl rollout restart statefulset/soldier-aramid-soldier -n aramid-soldier
```

### Kill switch

Designated freezers and the soldiers can pause the signing of all soldiers with a kill switch message on the Aramid chain. A soldier
sends one from its pod, with its own key:

```bash
ks() { kubectl -n aramid-soldier exec soldier-aramid-soldier-0 -c soldier -- sh -c 'mkdir -p /tmp/kill-switch-cli && cd /tmp/kill-switch-cli &&
  exec env consoleLogLevel=fatal /usr/src/app/node_modules/.bin/tsx /usr/src/app/cicd/killSwitch.ts "$@"' ks "$@"; }
ks status
ks freeze --reason "<what happened>"
ks unfreeze --freeze <transaction id of the freeze> --reason "<why it is safe again>"
```

Use `freeze` in an incident only, and coordinate an unfreeze with the team. If the soldier pod cannot run, the chart can start a
kill switch pod with the same key that runs no soldier (`--set killSwitchPod.enabled=true`, described in the chart README); switch
it off after the incident.

### Key rotation

A soldier can replace its keys without stopping the bridge. The team coordinates the steps: you add the new key next to the old one
in your configuration, the team publishes the new soldier set, and the bridge accounts are moved to it. Do not remove the old key
until the team confirms the move is complete.
