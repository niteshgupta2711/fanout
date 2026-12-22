{
COURSE.push({
  id: 'c10', num: '10', title: 'Many copies that repair themselves (Kubernetes, EKS)', blurb: 'Say how many copies you want, tell the platform how to check them, and find faults in a fixed order.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Describe the goal, not the steps', goal: 'Explain desired state and the loop that works towards it.', b: [
 ['p', R`Two copies of your prediction service are running. One dies at 3 a.m. Someone has to notice and start another. <b>Kubernetes</b> does this for you.`],
 ['rule', 'Desired state', R`You write down <b>what</b> you want: “two copies of this image”. A <b>controller</b> compares again and again: what is wanted, what exists? It then acts to close the gap. This is called <b>reconciliation</b>.`],
 ['ex', 'Follow the numbers', R`Wanted: 2.`, [
   R`Copies A and B exist. Nothing to do.`,
   R`A is deleted. Existing: 1, wanted: 2. The controller creates <b>C</b>.`,
   R`C is a new copy with a new name and a new address. What A had in its memory is gone.`,
   R`You change the wish to 3. A further copy D is created.`]],
 ['p', R`So if you delete A, have you made the service smaller? <b>No.</b> The wish still says 2, and a replacement appears within moments. To make it smaller, change the <b>wish</b>.`],
 ['an', R`A thermostat. You set 21 degrees. You do not switch the heating on and off. Opening a window does not change the setting.`],
 ['trap', R`Trying to “stop” a broken service by deleting its copies. They come back faster than you can type.`],
 ['ck', { k: 'num', q: R`Wanted: 3 copies. You delete 2 of them by hand and wait. How many are running in the end?`, a: 3, l: 'copies',
   hint: R`Did the wish change?`, sol: R`Three. The controller creates two new ones.`, miss: [[1, R`Only for a moment. Then the gap is closed.`]] }]
]},
{ id: 'l2', lv: 1, title: 'Pod, Deployment, Service, node', goal: 'Name the four basic parts and their jobs.', b: [
 ['p', R`<table class="t"><thead><tr><th>Part</th><th>Job</th></tr></thead><tbody><tr><td><b>Pod</b></td><td>The smallest unit: one or more containers that run together and share an address. Usually one container</td></tr><tr><td><b>Deployment</b></td><td>Keeps a number of equal, replaceable Pods alive and exchanges them for a new version</td></tr><tr><td><b>Service</b></td><td>One fixed name and address in front of changing Pods</td></tr><tr><td><b>Node</b></td><td>A computer in the cluster. On it the <b>kubelet</b> starts containers and runs checks</td></tr></tbody></table>`],
 ['rule', 'Why a Service', R`Pods come and go, and their addresses change. Clients only talk to the Service. It passes requests to matching Pods that are <b>ready</b>.`],
 ['p', R`The <b>control plane</b> is the brain: it stores all wishes in a database (etcd), offers the interface that <code>kubectl</code> talks to, and decides on which node a Pod runs (scheduler).`],
 ['an', R`Pods are waiters, the Deployment is the shift plan, the Service is the phone number of the restaurant, and the nodes are the rooms.`],
 ['trap', R`Storing something important in a Pod: uploaded files, a counter, a trained model. The next replacement starts empty. Use a database, object storage or a persistent volume.`],
 ['ck', { k: 'choice', q: R`A Pod was replaced and has a new address. What must the client change?`, o: [
   [R`Nothing, it uses the name of the Service`, true, R`The name and address of the Service stay the same.`],
   [R`It must look up the new Pod address`, false, R`That is the work the Service saves you.`],
   [R`It must be restarted`, false, R`The Service address stays the same.`]],
   hint: R`Whom does the client talk to?`, sol: R`The Service, not the Pod.` }]
]},
{ id: 'l3', lv: 2, title: 'Read a Deployment and a Service', goal: 'Follow one label through three places.', b: [
 ['p', R`<pre class="code"><code>apiVersion: apps/v1
kind: Deployment
metadata: {name: report}
spec:
  replicas: 2
  selector:
    matchLabels: {app: report}    # 1
  template:
    metadata:
      labels: {app: report}       # 2
    spec:
      containers:
        - name: server
          image: delivery@sha256:3f9a...
          ports: [{containerPort: 8000}]
          readinessProbe:
            httpGet: {path: /ready, port: 8000}
---
apiVersion: v1
kind: Service
metadata: {name: report}
spec:
  selector: {app: report}         # 3
  ports: [{port: 8000, targetPort: 8000}]</code></pre>`],
 ['rule', 'The label holds it together', R`(2) Each new Pod gets the label <code>app: report</code>. (1) The Deployment recognises its Pods by it. (3) The Service finds them by it. There is no other connection between Service and Deployment.`],
 ['ex', 'From wish to running', R`<code>kubectl apply -f report.yaml</code>`, [
   R`<code>apply</code> stores the wish. That it returns “created” says only that the wish was accepted.`,
   R`<code>kubectl rollout status deployment/report</code> waits until the copies are ready.`,
   R`<code>kubectl get pods -l app=report</code> shows two Pods with <code>1/1</code>: one of one container is ready.`,
   R`<code>kubectl get endpointslices -l kubernetes.io/service-name=report</code> shows the addresses that the Service really uses.`]],
 ['trap', R`Reading <code>port</code> and <code>targetPort</code> as the same. <code>port</code> is the Service’s port, <code>targetPort</code> the one in the container. If your program listens on 8080 and targetPort says 8000, all Pods are healthy and nobody reaches them.`],
 ['an', R`Guests with a blue ribbon belong to the blue table. Whoever loses the ribbon is still there, but no longer gets served.`],
 ['ck', { k: 'choice', q: R`You change <code>replicas: 2</code> to <code>3</code> and apply the file. Which part of the running Pods changes?`, o: [
   [R`None: one more Pod is created`, true, R`The template is the same.`],
   [R`All Pods are restarted`, false, R`Only a changed template exchanges Pods.`],
   [R`The label of the Service`, false, R`It is a different field.`]],
   hint: R`Did the template change?`, sol: R`Only the wished number did.` }]
]},
{ id: 'l4', lv: 2, title: 'A practice cluster on your computer', goal: 'Create, use and remove a local cluster safely.', b: [
 ['p', R`<b>kind</b> runs Kubernetes nodes as Docker containers. You can practise everything without a cloud account.`],
 ['p', R`<pre class="code"><code>kind create cluster --name lab \
  --kubeconfig ./kubeconfig --wait 120s
kind load docker-image delivery:1 --name lab
kubectl --kubeconfig ./kubeconfig apply -f report.yaml
kubectl --kubeconfig ./kubeconfig get pods
kind delete cluster --name lab \
  --kubeconfig ./kubeconfig</code></pre>`],
 ['rule', 'Know which cluster you are talking to', R`<code>kubectl</code> obeys the file and the <b>context</b> it is given. A separate <code>--kubeconfig</code> for practice makes it impossible to hit the company cluster by mistake. Check with <code>kubectl config current-context</code> before every change.`],
 ['ex', '“ErrImagePull”, although the image exists', R`<code>docker images</code> shows <code>delivery:1</code>, but the Pod does not start.`, [
   R`The node is a container with its <b>own</b> image store. Your computer’s store is another one.`,
   R`<code>kind load docker-image</code> copies the image into the node.`,
   R`For the tag <code>latest</code> Kubernetes always asks the registry, and it is not there. Use a real tag, or <code>imagePullPolicy: IfNotPresent</code>.`]],
 ['p', R`To look inside: <code>kubectl port-forward service/report 8092:8000</code> connects your port 8092 with <b>one</b> Pod behind the Service. It is good for looking, but it does not test load balancing, and it ends if this Pod is deleted.`],
 ['trap', R`Deleting “the cluster” from memory. Give the name, and look at <code>kind get clusters</code> first.`],
 ['an', R`A flight simulator with its own cockpit, not the button panel of the real aircraft.`],
 ['ck', { k: 'choice', q: R`You forward a port to a Service with three Pods and send 100 requests. How many Pods answer?`, o: [
   [R`One`, true, R`Port-forward chooses one Pod for the tunnel.`],
   [R`All three, evenly`, false, R`The tunnel does not go through the load balancing.`],
   [R`Two`, false, R`It is exactly one.`]],
   hint: R`Where does the tunnel end?`, sol: R`At one chosen Pod.` }]
]},
{ id: 'l5', lv: 2, title: 'Healthy Pods that nobody can reach', goal: 'Diagnose a wrong selector.', b: [
 ['p', R`We change only the selector of the Service: from <code>app: report</code> to <code>app: missing</code>. Predict two things. Do the Pods stop? Does the Service still have targets?`],
 ['ex', 'What you see', R`<code>kubectl patch service report --type merge -p '{"spec":{"selector":{"app":"missing"}}}'</code>`, [
   R`The Pods <b>keep running</b> and stay ready: <code>1/1</code>. The Deployment has its own selector and notices nothing.`,
   R`The EndpointSlice becomes <b>empty</b>. No Pod has the label <code>app: missing</code>.`,
   R`Clients get errors or time out, although every Pod is healthy.`,
   R`Repair: set the selector back. Moments later both addresses are in the EndpointSlice again. No Pod was restarted.`]],
 ['rule', 'The EndpointSlice tells the truth', R`It lists the addresses behind a Service and whether each is <code>ready</code>. An empty list has two usual causes: <b>labels do not match</b>, or <b>no Pod is ready</b>. The list of Pods tells you which.`],
 ['an', R`All telephones in the office work, but the switchboard has an old extension number.`],
 ['trap', R`Restarting the Pods because “the service is down”. They were fine. Now you have two problems and lost logs.`],
 ['ck', { k: 'choice', q: R`Pods: 2 of 2 ready. EndpointSlice: empty. What is most likely wrong?`, o: [
   [R`The selector of the Service does not match the labels`, true, R`Healthy Pods and an empty list point to the link between them.`],
   [R`The model has not finished loading`, false, R`Then the Pods would not be ready.`],
   [R`The cluster has too few nodes`, false, R`Then Pods would be “Pending”.`]],
   hint: R`The Pods are fine. What connects them to the Service?`, sol: R`Labels. Compare <code>kubectl get pods --show-labels</code> with the selector.` }]
]},
{ id: 'l6', lv: 2, title: 'Three probes, three consequences', goal: 'Choose the right probe for each situation.', b: [
 ['p', R`A process is running, but its model needs 20 seconds to load. Requests now would fail. The kubelet therefore asks each container questions, called <b>probes</b>.`],
 ['p', R`<table class="t"><thead><tr><th>Probe</th><th>Question</th><th>If it keeps failing</th></tr></thead><tbody><tr><td><b>Readiness</b></td><td>Can you take requests now?</td><td>Taken out of the Service. The container <b>keeps running</b></td></tr><tr><td><b>Liveness</b></td><td>Are you stuck for good?</td><td>The container is <b>restarted</b></td></tr><tr><td><b>Startup</b></td><td>Have you finished starting?</td><td>Holds back the other two; at the end of its patience the container is restarted</td></tr></tbody></table>`],
 ['rule', 'Defaults', R`Every 10 seconds, answer within 1 second, three failures in a row, no initial delay. An HTTP answer from 200 to 399 counts as success.`],
 ['ex', 'What belongs where', R`Four situations.`, [
   R`Model still loading: readiness false. The Pod gets no requests and finishes in peace.`,
   R`Program hangs in a deadlock: liveness. Only a restart helps.`,
   R`Database is down: <b>not</b> liveness! Restarting your Pod does not repair the database. All Pods would restart together, again and again.`,
   R`Predictions are wrong: none of them. Probes know nothing about quality.`]],
 ['trap', R`Using the same strict check for liveness and readiness. Under heavy load it answers too slowly, Kubernetes restarts the Pod, the others get more load, and then fail too. Keep liveness cheap and patient.`],
 ['an', R`Readiness: a sign “back in 5 minutes” on the counter. Liveness: calling an ambulance.`],
 ['ck', { k: 'choice', q: R`A Pod is overloaded for a minute and should get fewer requests, but keep its work. Which probe helps?`, o: [
   [R`Readiness`, true, R`It leaves the Service for a while and comes back.`],
   [R`Liveness`, false, R`That would restart it, and all work would be lost.`],
   [R`Startup`, false, R`It is only used at the beginning.`]],
   hint: R`Which one does not restart?`, sol: R`Readiness.` }]
]},
{ id: 'l7', lv: 3, title: 'The restart loop', goal: 'Calculate probe settings for a slow start.', b: [
 ['p', R`A strict liveness check and a model that loads for 60 seconds. What if the check fails before loading can finish?`],
 ['ex', 'It never ends', R`Check every 10 seconds, three failures, no startup probe.`, [
   R`Checks at about 0, 10 and 20 seconds fail. At the third failure the container is killed, after about 20 seconds.`,
   R`It starts again and loads from the beginning. After 20 seconds it is killed again.`,
   R`It is never ready. Kubernetes waits longer and longer between attempts: <code>CrashLoopBackOff</code>.`,
   R`The log shows only “loading model …”. There is no error, because the program did nothing wrong.`]],
 ['viz', 'probe', 'First set 60 seconds of loading without a startup probe. Then add startup attempts until the process survives.'],
 ['rule', 'Startup budget', R`$$\text{patience}\approx \text{failureThreshold}\times\text{periodSeconds}$$With 30 attempts every 10 seconds the program has about 300 seconds. As soon as it succeeds, the quick liveness checks take over. Choose at least double the slowest loading time you have measured, because a cold disk or network is slower.`],
 ['trap', R`Solving it with <code>initialDelaySeconds: 300</code> on the liveness probe. It works, but a program that gets stuck after 10 seconds is noticed only after 5 minutes, and a fast start does not help.`],
 ['an', R`Asking someone “are you awake?” every ten seconds while they are under anaesthetic, and starting the operation again each time.`],
 ['ck', { k: 'num', q: R`Loading takes at most 140 s. The startup probe runs every 10 s. You want double the time as patience. Which failureThreshold do you need?`, a: 28, l: 'attempts',
   hint: R`$2\times140$ seconds in steps of 10.`, sol: R`$280/10 = 28$.`, miss: [[14, R`That is exactly the loading time, with no reserve.`], [280, R`Those are seconds. Divide by the period.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Settings and secrets', goal: 'Hand configuration to a Pod and know what a Secret does not do.', b: [
 ['p', R`A <b>ConfigMap</b> holds settings that are not secret: a threshold, an address, a small file (at most 1 MiB). A <b>Secret</b> is meant for passwords and tokens. Both can appear as files or as environment variables.`],
 ['rule', 'Who notices a change?', R`Mounted as a <b>file</b>: it is updated after a while, but your program must read it again. With <code>subPath</code>: never updated. As an <b>environment variable</b>: only after a restart. The simple and safe way: a new name for each content (<code>settings-7f3a</code>) and a new rollout. Then the change can be seen and rolled back.`],
 ['ex', 'Is a Secret secret?', R`Someone shows you <code>cGFzc3dvcmQ=</code>.`, [
   R`That is Base64, a way of writing, not a protection. Decoded: <code>password</code>.`,
   R`By default Secrets are stored <b>unencrypted</b> in the cluster’s database. Encryption must be switched on.`,
   R`Whoever may read Secrets in the namespace, or create Pods there, can get at them.`,
   R`Better: keep them in a secret manager and let a role fetch them; at least restrict access and encrypt.`]],
 ['trap', R`Committing a Secret’s YAML to Git because it “looks encrypted”.`],
 ['an', R`Writing a password backwards on a note does not lock it away.`],
 ['ck', { k: 'choice', q: R`You change a threshold in a ConfigMap that is used as an environment variable. What do running Pods use?`, o: [
   [R`The old value until they are restarted`, true, R`Environment variables are read once, at the start.`],
   [R`The new value at once`, false, R`Environment variables are set when the process starts.`],
   [R`No value`, false, R`They keep the old one.`]],
   hint: R`When does a process get its environment?`, sol: R`At start. Trigger a rollout.` }]
]},
{ id: 'l9', lv: 3, title: 'Requests, limits and memory', goal: 'Set resources so that Pods are placed well and not killed.', b: [
 ['p', R`For each container you state two numbers per resource. The <b>request</b> is reserved: the scheduler looks for a node with that much free. The <b>limit</b> is the ceiling while running.`],
 ['rule', 'CPU slows, memory kills', R`Above the <b>CPU</b> limit the process is slowed down. Above the <b>memory</b> limit it is killed: <code>OOMKilled</code>, exit code 137. Memory cannot be “slowed down”.`],
 ['p', R`<pre class="code"><code>resources:
  requests: {cpu: "1", memory: 4Gi}
  limits:   {memory: 6Gi}</code></pre> <code>cpu: "1"</code> is one core, <code>500m</code> is half a core. If memory gets scarce on a node, Pods without any requests are removed first, and those whose requests equal their limits last.`],
 ['ex', 'How much memory does the API need?', R`The model file has 1.5 GB, and there are 2 worker processes.`, [
   R`In memory a model is often larger than on disk. Measured: 2.1 GB per process.`,
   R`Two processes: 4.2 GB. While loading, file and model are in memory together for a moment: peak 5.5 GB.`,
   R`Request 4.5 GiB, limit 6 GiB. With a limit of 5 GiB the Pod would die at every start, and only then.`]],
 ['p', R`GPUs are whole units: <code>nvidia.com/gpu: 1</code>. Without further tools two Pods cannot share one. A GPU that serves one request per minute still costs its full price.`],
 ['trap', R`Requests that are far too large “to be safe”. The cluster is full on paper and empty in reality, and you pay for the air. Set them from measurements, for example the 95% value of a week.`],
 ['an', R`Request: the table you reserve. Limit: how loud you may be before you are asked to leave.`],
 ['ck', { k: 'num', q: R`A node has 16 GB free for Pods. Each Pod requests 3 GB and really uses 1 GB. How many Pods does the scheduler place there?`, a: 5, l: 'Pods',
   hint: R`It counts requests, not use.`, sol: R`$16/3 = 5.33$, so 5.`, miss: [[16, R`Real use does not matter to the scheduler.`]] }]
]},
{ id: 'l10', lv: 3, title: 'Exchange versions without an outage', goal: 'Compute how many Pods run during a rolling update.', b: [
 ['p', R`If the Pod template changes (for example a new image), the Deployment exchanges the Pods step by step. Two settings limit it.`],
 ['rule', 'maxSurge and maxUnavailable', R`<b>maxSurge</b>: how many Pods may exist <b>additionally</b>. <b>maxUnavailable</b>: how many may be <b>missing</b>. Both are 25% by default. For percentages, surge is rounded <b>up</b>, unavailable is rounded <b>down</b>.`],
 ['viz', 'rollout', 'Try 1, 3, 4 and 10 replicas with the default values.'],
 ['ex', 'Ten replicas', R`Default values.`, [
   R`Surge: $2.5$ rounded up, $3$. At most $13$ Pods.`,
   R`Unavailable: $2.5$ rounded down, $2$. At least $8$ available.`,
   R`Is there room for three more Pods? With one GPU per Pod you would need three free GPUs. Otherwise set surge 0 and unavailable 1, and accept less capacity for a while.`]],
 ['p', R`Back again: <code>kubectl rollout undo deployment/report</code>. Kubernetes keeps 10 old versions by default. It brings back the <b>template</b>, not a database, not a ConfigMap with the same name.`],
 ['trap', R`Without a readiness probe a Pod counts as ready as soon as its process runs. The rollout then exchanges all Pods for ones that are still loading. “Rolling” does not promise zero downtime. Good probes, spare capacity and a clean shutdown do.`],
 ['an', R`Changing the tyres of a bus fleet: always two buses in the workshop, the others drive.`],
 ['ck', { k: 'num', q: R`6 replicas, maxSurge 25%, maxUnavailable 25%. How many Pods exist at most during the update?`, a: 8, l: 'Pods',
   hint: R`25% of 6 is 1.5; round up.`, sol: R`$6+2 = 8$.`, miss: [[7, R`Surge is rounded up: 1.5 becomes 2.`], [5, R`That is the minimum available: $6-1$.`]] }]
]},
{ id: 'l11', lv: 3, title: 'More copies when more is asked', goal: 'Use the autoscaling formula and know its limits.', b: [
 ['p', R`<code>replicas: 3</code> means three, on a quiet night and on Black Friday. A <b>HorizontalPodAutoscaler</b> (HPA) changes the number according to a measurement.`],
 ['rule', 'The formula', R`$$\text{wanted}=\left\lceil \text{current}\times\frac{\text{measured}}{\text{target}}\right\rceil$$If the ratio is within 10% of 1, nothing happens. It is checked about every 15 seconds. For scaling <b>down</b>, the highest suggestion of the last 5 minutes counts, so that the number does not jump up and down.`],
 ['viz', 'hpa', 'Set 4 replicas, measured 90%, target 60%. Then 63%: why does nothing happen?'],
 ['ex', 'Two layers', R`The HPA wants 20 Pods, but only 12 fit on the nodes.`, [
   R`8 Pods stay <code>Pending</code>. The HPA creates Pods, not computers.`,
   R`A second tool (Cluster Autoscaler, Karpenter, or EKS Auto Mode) adds nodes. That takes minutes.`,
   R`Then the image is pulled and the model loaded: more minutes.`,
   R`So the service needs a reserve for the time in between: choose the target at 60%, not 95%.`]],
 ['p', R`CPU is a poor measure for GPU services: the CPU is idle while the GPU works. Use requests in progress or the length of the queue.`],
 ['trap', R`No CPU request on the container. “60%” means 60% <b>of the request</b>. Without a request there is no percentage, and the HPA does nothing.`],
 ['an', R`Opening more tills when the queue grows. The new cashier first has to drive to the shop.`],
 ['ck', { k: 'num', q: R`5 replicas, measured 84% CPU, target 60%. How many replicas does the HPA want?`, a: 7, l: 'replicas',
   hint: R`$5\times84/60$`, sol: R`$5\times1.4 = 7$.`, miss: [[4, R`Measured over target, not the reverse.`]] }]
]},
{ id: 'l12', lv: 2, title: 'EKS: Kubernetes from Amazon', goal: 'Say what EKS takes over and what stays with you.', b: [
 ['p', R`With <b>Amazon EKS</b>, AWS runs the control plane. Your files for Deployment and Service stay the same.`],
 ['p', R`<table class="t"><thead><tr><th>AWS takes care of</th><th>You take care of</th></tr></thead><tbody><tr><td>API server and etcd, their copies and backups</td><td>Your images, probes, resources, releases</td></tr><tr><td>Offering new Kubernetes versions</td><td>Upgrading in time and testing before</td></tr><tr><td>With EKS Auto Mode also nodes, storage and load balancers</td><td>Rights, network rules, costs, monitoring of your service</td></tr></tbody></table>`],
 ['rule', 'First: who am I, where am I?', R`<pre class="code"><code>aws sts get-caller-identity
kubectl config get-contexts
aws eks update-kubeconfig --name CLUSTER \
  --region REGION --kubeconfig ./eks.kubeconfig
kubectl --context CTX -n NAMESPACE get pods</code></pre> <code>update-kubeconfig</code> changes your current context by default. A separate file and an explicit <code>--context</code> prevent accidents.`],
 ['ex', 'What does the control plane cost?', R`Prices in December 2026, in US dollars.`, [
   R`Standard: 0.10 per cluster and hour. A month has about 730 hours: 73 dollars, before any node runs.`,
   R`A Kubernetes version has 14 months of standard support. After that comes extended support at 0.60 per hour: 438 dollars a month. Upgrading in time saves 365 a month per cluster.`,
   R`Nodes, load balancers, disks, logs and traffic come on top and usually cost far more.`]],
 ['p', R`Two kinds of rights are often confused. The <b>node</b> needs permission to pull images. The <b>application</b> needs permission to read S3. Give the second one to the Pod itself, with <b>EKS Pod Identity</b> or IAM roles for service accounts, not to the whole node.`],
 ['trap', R`Creating a cluster for one small API. A container service such as ECS, or a single virtual machine with Docker, is cheaper and easier for one or two services.`],
 ['an', R`Renting a kitchen with a caretaker. The building is looked after. You still do the cooking.`],
 ['ck', { k: 'num', q: R`Three clusters on standard support at 0.10 dollars per hour, 730 hours. What do the control planes cost per month, in dollars?`, a: 219, l: 'dollars',
   hint: R`$0.10\times730$ per cluster.`, sol: R`$3\times73 = 219$.`, miss: [[73, R`That is one cluster.`]] }]
]},
{ id: 'l13', lv: 2, title: 'Find the fault in a fixed order', goal: 'Diagnose a failed release from symptoms.', b: [
 ['p', R`A new Pod runs a prediction API. Its phase is <code>Running</code>, but it is <b>not ready</b>. The events say “readiness probe failed: HTTP 404”. A direct request to <code>/ready</code> gives 200, and <code>/predict</code> gives the right result. The configuration contains: <pre class="code"><code>readinessProbe:
  httpGet: {path: /health, port: 8000}
  periodSeconds: 5</code></pre>`],
 ['ex', 'Solve it', R`Which field is wrong, and will the container be restarted?`, [
   R`The app offers <code>/ready</code>, the probe asks for <code>/health</code>. 404 means: the server answers, but this path does not exist. Change <code>path</code> to <code>/ready</code>.`,
   R`No restart: this is a <b>readiness</b> failure. The container keeps running and only gets no requests. A liveness probe with the same mistake would restart it forever.`,
   R`More machines would not help. Nothing is overloaded.`,
   R`After the repair, check in this order: Pod ready → address in the EndpointSlice → a known request through the real address → right version and right value.`]],
 ['viz', 'incident', 'Choose a symptom. The first place to look is different each time.'],
 ['rule', 'Four different facts', R`<b>Running</b>: the process started. <b>Ready</b>: the configured checks pass. <b>Reachable</b>: the Service has it as a target and the route works. <b>Correct</b>: a known request gives the known answer. Each can be true while the next is false.`],
 ['trap', R`Beginning with <code>kubectl delete pod</code>. It removes the evidence: events and log. Look first: <code>describe</code>, <code>logs</code>, <code>logs --previous</code>, <code>get events --sort-by=.metadata.creationTimestamp</code>.`],
 ['an', R`A lamp stays dark: bulb, switch, fuse, power station. Checking in this order is faster than calling the electricity company first.`],
 ['ck', { k: 'choice', q: R`Pod: Running and Ready. EndpointSlice: contains the address. A request through the public address: timeout. Where do you look?`, o: [
   [R`At the route from outside: load balancer, firewall rules, DNS`, true, R`Everything inside the cluster is proven to be fine.`],
   [R`At the readiness probe`, false, R`It passes.`],
   [R`At the labels`, false, R`They match, because the address is listed.`]],
   hint: R`Which link of the chain is not proven yet?`, sol: R`The route from outside to the Service: load balancer, firewall rules, DNS.` }]
]},
{ id: 'l14', lv: 4, title: 'Shutting down cleanly, and planned disruption', goal: 'Avoid lost requests when Pods are removed.', b: [
 ['p', R`Pods are removed often: releases, scaling, node maintenance. Every time, requests can be lost, even if everything is “healthy”.`],
 ['ex', 'The race when stopping', R`Two things start at the <b>same time</b>.`, [
   R`Kubernetes removes the Pod’s address from the EndpointSlice. All nodes and load balancers must learn of it: up to a few seconds.`,
   R`At the same time the container gets the signal <code>SIGTERM</code>. If the program stops at once, requests that are still being sent there hit a closed door.`,
   R`Remedy: first a short pause (<code>preStop</code> with <code>sleep 5</code>), then take no new work, finish the current requests, and exit.`,
   R`After 30 seconds in total (<code>terminationGracePeriodSeconds</code>) <code>SIGKILL</code> comes. For answers that take 90 seconds, raise this value.`]],
 ['rule', 'Protection against too much at once', R`A <b>PodDisruptionBudget</b> says: “at least 2 Pods must stay available” during <b>planned</b> work, such as emptying a node. It does not help against a power failure. <b>Spread rules</b> place copies on different nodes and zones, so that one failure does not take all of them.`],
 ['p', R`Long training runs are different. Use a <b>Job</b>, not a Deployment: it should end, not run forever. Save checkpoints, because the node may disappear, and on cheap spot machines it will. For training over several nodes all Pods must start together (“gang scheduling”), or half of them wait for the others and block expensive GPUs.`],
 ['trap', R`A budget with <code>minAvailable: 1</code> for a Deployment with one replica. No node with this Pod can ever be emptied, and cluster upgrades get stuck.`],
 ['an', R`Closing a shop: first turn the sign, then serve the guests who are inside, then switch off the light.`],
 ['ck', { k: 'num', q: R`preStop waits 5 s. The longest request takes 40 s. What is the smallest sensible terminationGracePeriodSeconds, with 5 s of reserve?`, a: 50, l: 'seconds',
   hint: R`The waiting time counts as well.`, sol: R`$5+40+5 = 50$. The default of 30 would cut off long requests.`, miss: [[45, R`Add the reserve.`], [30, R`That is the default, and too short here.`]] }]
]}
  ],
  practice: [
   [1, R`Explain Pod, Deployment and Service in one sentence each.`, R`Unit, manager, address.`, R`A Pod is the smallest running unit with one or more containers. A Deployment keeps a wished number of equal Pods alive and exchanges versions. A Service is a fixed address that leads to the matching ready Pods.`],
   [1, R`Wanted 4, existing 6. What does the controller do?`, R`Close the gap.`, R`It removes two Pods.`],
   [1, R`Which probe restarts a container, and which only takes it out of traffic?`, R`Two of three.`, R`Liveness (and startup, when its patience ends) restarts. Readiness only takes it out of traffic.`],
   [2, R`A Pod is <code>Pending</code> for ten minutes. Give three causes and the command that shows which.`, R`The scheduler explains itself in the events.`, R`Not enough free CPU, memory or GPU for the requests; a node rule or taint excludes all nodes; the volume cannot be attached. <code>kubectl describe pod NAME</code>, at the bottom under Events.`],
   [2, R`Compute for 7 replicas with default values: the most Pods and the fewest available during a rollout.`, R`25% of 7 is 1.75.`, R`Surge 2, so at most $9$. Unavailable 1, so at least $6$.`],
   [2, R`HPA: 8 replicas, measured 30 requests in progress per Pod, target 20. What does it want? What at a measured 21?`, R`Ratio 1.5 and 1.05.`, R`$8\times1.5 = 12$. At 21 the ratio is 1.05, within the tolerance of 10%: it stays at 8.`],
   [3, R`A service is called through one long-lived HTTP/2 connection (gRPC). Three Pods exist, but one has all the load. Why, and what helps?`, R`A Service distributes connections, not requests.`, R`Normal Service load balancing chooses a Pod when the connection is made. All later requests on this connection go to the same Pod. Remedies: load balancing in the client with a list of Pod addresses (headless Service), a proxy or mesh that distributes single requests, or closing connections regularly.`],
   [3, R`The liveness probe calls <code>/predict</code> with an example. Average answer 0.4 s, at peak 1.5 s. The timeout is 1 s. Describe what happens at peak time and give a better design.`, R`Who gets the load of a restarted Pod?`, R`At peak the probe exceeds one second three times in a row, and the Pod is restarted. Its load goes to the others, they become slower and are restarted as well: a chain reaction. Better: liveness asks a cheap endpoint that only shows that the main loop is alive, with a timeout of several seconds and more failures; readiness reports overload; a separate test outside checks predictions.`],
   [4, R`Three replicas, each 99% available, independent. (a) What is the probability that at least one works? (b) Why is the real value much worse? (c) What do you do about it?`, R`$0.01^3$.`, R`(a) $1-0.01^3 = 99.9999\%$. (b) They are not independent: same node, same zone, same faulty release, same database, same expired certificate, same poisonous request. One common cause of 0.1% limits everything to 99.9%. (c) Spread over nodes and zones, release step by step, separate critical dependencies, limit the effect of single requests, practise failures.`],
   [4, R`Design the serving of a language model with 40 GB of weights on EKS: start time, probes, scaling, releases, cost. Give numbers for a loading speed of 1 GB/s.`, R`How long until a new copy helps?`, R`Loading at least 40 s, plus node start (2–5 min) and image pull. Weights from a volume or local disk of the node, not in the image. Startup probe: 40 s expected, patience ≥ 300 s; readiness after the first test token; patient liveness. Scale by queue length or tokens in progress, not CPU, and keep one spare copy because new capacity arrives after minutes. Release: surge 1 needs one free GPU; otherwise blue/green outside peak time. Grace period longer than the longest answer (for example 120 s), and stop accepting first. Cost: GPU hours dominate, so measure tokens per GPU hour, use batching, and scale to zero at night only if several minutes of start time are acceptable.`]
  ]
});
}
