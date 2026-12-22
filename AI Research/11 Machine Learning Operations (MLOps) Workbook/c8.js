{
COURSE.push({
  id: 'c8', num: '8', title: 'Pack it and serve it (Docker, FastAPI)', blurb: 'The same program on every computer, and a front door that checks every request.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Image and container', goal: 'Tell the two apart and read a first Docker command.', b: [
 ['p', R`“It works on my computer” often means: the right Python version and packages are installed there. A <b>Docker image</b> packs a program together with everything it needs. A <b>container</b> is a running process that was started from an image.`],
 ['rule', 'Plan and instance', R`An image is fixed and can only be read. From one image you can start many containers. Each has its own small writable layer on top. Containers share the operating system kernel of the host, so they start in moments and are much lighter than virtual machines.`],
 ['p', R`<pre class="code"><code>docker build -t delivery:1 .     # make the image
docker run --rm delivery:1       # start one
docker ps                        # what is running
docker logs NAME                 # its output</code></pre>`],
 ['an', R`Image: a frozen ready meal with a fixed recipe. Container: one portion that is warm now. Salting your portion does not change the meals in the freezer.`],
 ['trap', R`“A container is a small virtual machine.” It has no kernel of its own. An image built for an ARM processor (many Macs) does not simply run on an Intel server. Build for the target: <code>--platform linux/amd64</code>.`],
 ['ck', { k: 'choice', q: R`You start three containers from one image and change a file in the first. What do the other two see?`, o: [
   [R`The original file`, true, R`Each container has its own writable layer.`],
   [R`The changed file`, false, R`The image did not change, and the layers are separate.`],
   [R`An error`, false, R`They do not notice anything.`]],
   hint: R`Where does the change live?`, sol: R`In the writable layer of the first container only.` }]
]},
{ id: 'l2', lv: 1, title: 'A Dockerfile, line by line', goal: 'Explain each instruction of a small Dockerfile.', b: [
 ['p', R`We serve one saved prediction as a file: <pre class="code"><code>FROM python:3.12-slim
WORKDIR /app
COPY prediction.json .
EXPOSE 8000
CMD ["python", "-m", "http.server", "8000", \
     "--bind", "0.0.0.0"]</code></pre>`],
 ['p', R`<table class="t"><thead><tr><th>Line</th><th>Meaning</th></tr></thead><tbody><tr><td><code>FROM</code></td><td>Start from an existing image with Python</td></tr><tr><td><code>WORKDIR</code></td><td>The folder for all following steps</td></tr><tr><td><code>COPY</code></td><td>Copy a file from your computer into the image, <b>at build time</b></td></tr><tr><td><code>EXPOSE</code></td><td>Documentation: the program listens on 8000. It opens nothing</td></tr><tr><td><code>CMD</code></td><td>What to start when a container runs</td></tr></tbody></table>`],
 ['ex', 'You change the file afterwards', R`<code>prediction.json</code> says 7. You build and start. Then you change it to 9 on your computer and restart the container.`, [
   R`<code>COPY</code> happened during the build. The image contains the file with <b>7</b>.`,
   R`Restarting uses the same image. The answer is still <b>7</b>.`,
   R`To see 9: build a new image and start a <b>new</b> container from it.`]],
 ['rule', 'Exec form', R`Write <code>CMD ["python", "app.py"]</code> with brackets. Then your program is process number 1 and receives the stop signal. With <code>CMD python app.py</code> a shell sits in between and may not pass the signal on. The container is then killed after ten seconds instead of finishing cleanly.`],
 ['trap', R`Editing files inside a running container to repair production. The next restart from the image brings the old fault back, and nobody knows what was changed.`],
 ['an', R`Printing a book. Correcting your manuscript afterwards does not change printed copies.`],
 ['ck', { k: 'num', q: R`The file says 7 at build time. You change it to 9, then start a second new container from the <b>same</b> image. What does the second one serve?`, a: 7,
   hint: R`When was the file copied?`, sol: R`The image contains 7.`, miss: [[9, R`COPY does not run again at start.`]] }]
]},
{ id: 'l3', lv: 2, title: 'Ports: the way in', goal: 'Read -p and explain two addresses that look similar.', b: [
 ['p', R`A container has its own network. A program listening on port 8000 <b>inside</b> is not reachable from outside until you <b>publish</b> the port.`],
 ['p', R`<pre class="code"><code>docker run -d --name report \
  -p 127.0.0.1:8088:8000 delivery:1
#    host address:host port:container port
curl http://127.0.0.1:8088/prediction.json</code></pre>`],
 ['ex', 'Two addresses, two meanings', R`Both appear in this example.`, [
   R`<code>--bind 0.0.0.0</code> <b>inside</b> the container: accept connections from all of the container’s network interfaces. With <code>127.0.0.1</code> there, only the container itself could connect, and publishing would not help.`,
   R`<code>127.0.0.1:8088</code> <b>on the host</b>: only programs on this computer may connect.`,
   R`Without the host address (<code>-p 8088:8000</code>) Docker publishes on <b>all</b> interfaces. Everyone in the café network can reach it.`]],
 ['rule', 'Inside wide, outside narrow', R`Listen on <code>0.0.0.0</code> inside. Publish on <code>127.0.0.1</code> outside, unless others are meant to connect.`],
 ['trap', R`Believing that <code>EXPOSE 8000</code> publishes the port. It is only a note for readers and tools.`],
 ['an', R`A hotel room with a phone. Inside, the phone accepts every call. Which calls get through is decided by the reception.`],
 ['ck', { k: 'choice', q: R`<code>-p 127.0.0.1:9000:8000</code>. Which address do you open in the browser of the host?`, o: [
   [R`127.0.0.1:9000`, true, R`Host port first, container port second.`],
   [R`127.0.0.1:8000`, false, R`That is the port inside.`],
   [R`0.0.0.0:8000`, false, R`That is where the program listens inside the container.`]],
   hint: R`Host : container`, sol: R`The left port belongs to the host.` }]
]},
{ id: 'l4', lv: 2, title: 'What survives a restart', goal: 'Predict which files are still there after stop, start and replace.', b: [
 ['p', R`A program writes <code>note.txt</code> into its container. Is the file still there later?`],
 ['p', R`<table class="t"><thead><tr><th>Action</th><th>File in the container layer</th><th>File in a volume</th></tr></thead><tbody><tr><td><code>docker stop</code>, <code>docker start</code></td><td>still there</td><td>still there</td></tr><tr><td><code>docker rm</code> and a new <code>docker run</code></td><td><b>gone</b></td><td>still there</td></tr></tbody></table>`],
 ['rule', 'Treat containers as disposable', R`Everything that matters lives outside: in a <b>volume</b>, a database or an object store. Start with <code>-v notes:/app/notes</code> to connect a volume. In Kubernetes containers are replaced all the time, without asking you.`],
 ['ex', 'Where should the model be?', R`Two ways are common.`, [
   R`<b>In the image</b>: one digest names program and model together. Simple and safe. The image grows, and each new model needs a build.`,
   R`<b>Loaded at start</b> from S3: small image, model changes without a build. But the start needs network and rights, and the release has two parts that must fit together. Record both and check the hash after loading.`,
   R`Up to a few hundred megabytes the first way is usually best. For many gigabytes, use the second, or a volume that is filled once.`]],
 ['trap', R`Writing the prediction log into a file inside the container. With the next release it is gone. Write to standard output and let the platform collect it.`],
 ['an', R`A hotel room is cleaned after each guest. Valuables belong in the safe.`],
 ['ck', { k: 'choice', q: R`A container writes feedback to <code>/app/feedback.csv</code>. You release a new version. What happens to the file?`, o: [
   [R`It is lost with the old container, unless /app is on a volume`, true, R`The writable layer belongs to that one container.`],
   [R`It is copied into the new container`, false, R`Nobody copies it.`],
   [R`It is stored in the image`, false, R`Running containers do not change the image.`]],
   hint: R`New version means a new container.`, sol: R`Send feedback to a database or a volume.` }]
]},
{ id: 'l5', lv: 2, title: 'Layers and the build cache', goal: 'Order a Dockerfile so that rebuilding takes seconds.', b: [
 ['p', R`Each instruction creates a <b>layer</b>. Docker reuses a layer if the instruction and its input files did not change. But as soon as one layer changes, <b>all later layers</b> are built again.`],
 ['viz', 'layers', 'Change one line of your code. Compare both orders. The seconds are invented, the rule is real.'],
 ['rule', 'Rare changes first', R`First the base image, then the list of packages and their installation, then your code. <pre class="code"><code>COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ app/</code></pre>`],
 ['ex', 'Calculate the difference', R`Installing takes 60 seconds, copying 1 second. You change your code 20 times a day.`, [
   R`Requirements first: only the last layer is new. $20\times1 = 20$ seconds.`,
   R`Everything copied first: the copy changes, so the installation runs again. $20\times61 = 1220$ seconds, more than 20 minutes.`]],
 ['p', R`Add a file <code>.dockerignore</code> with <code>.git</code>, <code>.venv</code>, <code>data/</code> and <code>.env</code>. The build gets faster, and secrets do not slip into the image.`],
 ['trap', R`<code>COPY .env .</code> and then <code>RUN rm .env</code>. The file is still in the earlier layer, and anyone with the image can read it. Hand secrets over when starting, or use <code>RUN --mount=type=secret</code> for the build.`],
 ['an', R`Getting dressed: if you change your socks, you need not change your jacket. If you change your shirt, the jacket must come off as well.`],
 ['ck', { k: 'choice', q: R`Order: FROM, COPY requirements, RUN pip install, COPY app. You add a package to the requirements. What is built again?`, o: [
   [R`COPY requirements, pip install and COPY app`, true, R`From the first change on, everything.`],
   [R`Only COPY requirements`, false, R`Later layers build on it.`],
   [R`Only COPY app`, false, R`That happens when only the code changes.`]],
   hint: R`Find the first changed layer.`, sol: R`This one and all that follow.` }]
]},
{ id: 'l6', lv: 2, title: 'Tag or digest', goal: 'Name an image so that it cannot change behind your back.', b: [
 ['p', R`<code>delivery:1</code> is a <b>tag</b>: a movable label. Tomorrow someone may push another image with the same tag. <code>latest</code> is not special: it is just the tag used when you give none.`],
 ['rule', 'Digest', R`The <b>digest</b> is a SHA-256 value over the image’s description: <code>delivery@sha256:3f9a…</code>. It names exactly one content. Release by digest. Use tags for people.`],
 ['ex', 'Tested is not started', R`CI builds <code>delivery:latest</code> and tests it at 10:00.`, [
   R`At 10:05 a colleague pushes another build with the same tag.`,
   R`At 10:10 the server pulls <code>delivery:latest</code>. It gets the 10:05 image. Nobody tested it.`,
   R`With the digest from 10:00 the server gets exactly the tested image, or an error. Never something else.`]],
 ['p', R`The same holds for the base image. <code>python:3.12-slim</code> gets security updates under the same name. Pin the digest for repeatable builds, <b>and</b> let a bot propose updates, so that you do not stay on an old image with known holes.`],
 ['trap', R`Saying “same tag, so same image” when comparing two servers. Compare digests: <code>docker inspect --format '{{.RepoDigests}}'</code>.`],
 ['an', R`“The red car in front of the house” and the vehicle’s chassis number.`],
 ['ck', { k: 'choice', q: R`Two servers run <code>delivery:2</code> but answer differently. What do you compare first?`, o: [
   [R`The digests of the running images`, true, R`The tag may have moved between the two pulls.`],
   [R`The names of the containers`, false, R`They are free to choose.`],
   [R`The EXPOSE line`, false, R`It does not change behaviour.`]],
   hint: R`What identifies the content?`, sol: R`The digest. Then environment variables and the model hash.` }]
]},
{ id: 'l7', lv: 1, title: 'An API with a contract', goal: 'Describe a request and reject wrong ones with FastAPI.', b: [
 ['p', R`An <b>API</b> is a door for other programs. <b>FastAPI</b> is a Python library that builds such doors and checks each request against a class that you write.`],
 ['p', R`<pre class="code"><code>from pydantic import BaseModel, ConfigDict, Field

class DeliveryInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    distance_km: float = Field(
        ge=0, le=1000, allow_inf_nan=False,
        strict=True)

@app.post("/predict")
def predict(data: DeliveryInput):
    row = [[data.distance_km]]
    minutes = float(state.model.predict(row)[0])
    return {"model_version": state.version,
            "prediction_minutes": round(minutes, 3)}</code></pre>`],
 ['ex', 'Five requests', R`The model is “5 + 2 per km”.`, [
   R`<code>{"distance_km": 1}</code>: status 200, version <code>delivery-v1</code>, <b>7.0</b> minutes.`,
   R`<code>{}</code>: 422, the field is missing. <code>{"distance_km": -1}</code>: 422, too small.`,
   R`<code>{"distance_km": 1001}</code>: 422, too large.`,
   R`<code>{"distance_km": 1, "units": "metres"}</code>: 422, unknown field.`]],
 ['p', R`Why refuse the extra field <code>units</code> instead of ignoring it? The sender believes that 1 <b>metre</b> will be understood. If the API ignores the field, it computes with 1 <b>kilometre</b> and returns 200. The refusal turns a silent wrong answer into a clear message.`],
 ['rule', '4xx and 5xx', R`<b>4xx</b>: the caller made a mistake (422: the content does not fit the contract). <b>5xx</b>: we made a mistake. Do not mix them: only 5xx should wake somebody up.`],
 ['trap', R`Sending the complete wrong input back in the error message or writing it to the log. It may contain personal data. Return field name, reason and error type.`],
 ['an', R`A counter clerk who hands an incorrect form back at once, with a cross next to the line, instead of guessing.`],
 ['ck', { k: 'choice', q: R`A client sends <code>{"distance_km": "1"}</code> with quotation marks. The field has <code>strict=True</code>. What happens?`, o: [
   [R`422, because text is not a number`, true, R`Without strict, “1” would be converted.`],
   [R`200 with 7 minutes`, false, R`That would happen without strict.`],
   [R`500, because the model fails`, false, R`The model is never called.`]],
   hint: R`What does strict forbid?`, sol: R`Silent conversion of types.` }]
]},
{ id: 'l8', lv: 2, title: 'Load once, answer often', goal: 'Load the model at start and release it at the end.', b: [
 ['p', R`Loading a model may take seconds or minutes. Doing it in every request would be absurd. FastAPI has a place for start and end: the <b>lifespan</b>.`],
 ['p', R`<pre class="code"><code>@asynccontextmanager
async def lifespan(app):
    app.state.bundle = joblib.load(MODEL_PATH)
    yield                  # requests from here on
    del app.state.bundle   # clean up

app = FastAPI(lifespan=lifespan)

@app.get("/ready")
def ready():
    return {"model_version":
            app.state.bundle["version"]}</code></pre>`],
 ['rule', 'Before yield, after yield', R`Everything before <code>yield</code> runs before the first request. If loading fails, the server does not start, and that is good: better no server than one without a model. “Once” means once <b>per process</b>. Four worker processes hold four copies in memory.`],
 ['ex', 'Test start and end', R`<code>TestClient</code> calls the app without a network.`, [
   R`<code>with TestClient(app) as client:</code> runs start and end. Without <code>with</code> the model is never loaded, and <code>/predict</code> fails.`,
   R`Inside: check <code>/ready</code>, one good request, and each kind of bad request.`,
   R`After the block: check that <code>app.state.bundle</code> is gone.`,
   R`This does not test the real server, ports or timeouts. Start it once: <code>uvicorn app:app --port 8089</code>, open <code>/docs</code> and try it.`]],
 ['trap', R`Training in the request handler, or downloading the model on the first request. The first user waits a minute, and ten first users start ten downloads.`],
 ['an', R`A cook heats the oven before opening, not for each guest.`],
 ['ck', { k: 'num', q: R`The model needs 3 GB. The server runs 4 worker processes, each with its own copy. How many GB do the models need?`, a: 12, l: 'GB',
   hint: R`Per process.`, sol: R`$4\times3 = 12$ GB.`, miss: [[3, R`Processes do not automatically share memory.`]] }]
]},
{ id: 'l9', lv: 3, title: 'def, async def, threads and processes', goal: 'Choose the right kind of handler for heavy work.', b: [
 ['p', R`A server answers many clients at once. Python offers several ways, and one of them blocks everything if you use it wrongly.`],
 ['rule', 'The rule for handlers', R`<b><code>def</code></b>: FastAPI runs it in a pool of threads. Right for normal computing code. <b><code>async def</code></b>: runs in the one main loop. Right only if the function mostly <b>waits</b> with <code>await</code>. Heavy computing in <code>async def</code> stops <b>all</b> requests, also <code>/ready</code>.`],
 ['ex', 'What a slow handler does', R`A prediction computes for 2 seconds. Ten requests arrive at once.`, [
   R`<code>async def</code> with computing inside: one after the other. The last one waits 20 seconds. The readiness check gets no answer in between.`,
   R`<code>def</code>: ten threads. Python lets only one thread run Python code at a time, but NumPy, PyTorch and similar libraries release this lock while computing. So they can overlap, up to the number of cores.`,
   R`Several <b>processes</b>: real parallel work, but one model copy each.`,
   R`One GPU: more threads do not make it faster. Collect requests into a batch (lesson 11).`]],
 ['trap', R`Many threads times many threads. Eight workers, each using eight computing threads, fight for eight cores, and everything becomes slower. Set <code>OMP_NUM_THREADS=1</code> if you run several processes, then measure.`],
 ['an', R`One waiter (the loop) takes orders. If the waiter cooks the food personally, nobody else can order.`],
 ['ck', { k: 'choice', q: R`Your handler calls <code>model.predict(…)</code>, which computes for 300 ms. Which form?`, o: [
   [R`<code>def</code>`, true, R`It runs in the thread pool, and the loop stays free.`],
   [R`<code>async def</code>, because it is modern`, false, R`Without <code>await</code> it blocks everybody.`],
   [R`It makes no difference`, false, R`It decides whether the health check still answers.`]],
   hint: R`Does it wait or compute?`, sol: R`It computes. Use <code>def</code>.` }]
]},
{ id: 'l10', lv: 3, title: 'Small and safe images', goal: 'Reduce size and attack surface of an image.', b: [
 ['p', R`A smaller image starts faster and contains fewer programs with security holes. Compilers and test tools do not belong in production.`],
 ['p', R`A <b>multi-stage build</b> builds in one image and copies only the result into a second: <pre class="code"><code>FROM python:3.12-slim AS build
WORKDIR /app
COPY requirements.lock .
RUN pip install --no-cache-dir \
    --prefix=/install -r requirements.lock

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /install /usr/local
COPY app/ app/
RUN useradd --uid 10001 runner
USER 10001
CMD ["uvicorn", "app.main:app", \
     "--host", "0.0.0.0", "--port", "8000"]</code></pre>`],
 ['rule', 'Safety list', R`Do not run as root (<code>USER</code>). File system read-only where possible (<code>--read-only</code>). No secrets in layers. Pin the base image. Scan the image for known holes. For ML: install the CPU version of PyTorch if there is no GPU; it saves several gigabytes.`],
 ['ex', 'What a hole can do', R`A library in your API has a flaw that lets a stranger run commands.`, [
   R`As root with a writable system: they can change files, install tools and try to break out to the host.`,
   R`As user 10001, read-only, without a shell and with a narrow network: far fewer possibilities.`,
   R`The hole is the same. The damage is not.`]],
 ['trap', R`Using <code>alpine</code> images for Python because they are tiny. Many scientific packages have no ready-made files for it, or behave differently. Then the build takes long and the image gets larger. <code>slim</code> is the safe choice.`],
 ['an', R`Moving house: you pack the furniture, not the scaffolding from the renovation.`],
 ['ck', { k: 'choice', q: R`What does a multi-stage build achieve?`, o: [
   [R`The final image contains only what you copy into the last stage`, true, R`Build tools stay behind.`],
   [R`The program runs in several containers`, false, R`The result is one image.`],
   [R`The cache is switched off`, false, R`Each stage uses the cache.`]],
   hint: R`Which stage becomes the image?`, sol: R`Only the last stage: the final image contains what you copy into it, and nothing else.` }]
]},
{ id: 'l11', lv: 4, title: 'Response time under load', goal: 'Predict when a service becomes slow, and use batching.', b: [
 ['p', R`A prediction takes 50 ms. Does every user wait 50 ms? Only if nobody else is there. Otherwise people queue.`],
 ['rule', 'One worker, random arrivals', R`With service time $S$ and $\lambda$ requests per second, the worker is busy a share $\rho=\lambda S$ of the time. The average response time is about$$W=\frac{S}{1-\rho}$$(random arrivals and random service times, the M/M/1 model). The average number of requests inside is $L=\lambda W$ (<b>Little’s law</b>, always true).`],
 ['viz', 'queue', 'Move the load up. Nothing much happens until about 70%. Then the time explodes.'],
 ['ex', 'Four loads at 50 ms', R`The worker manages at most 20 per second.`, [
   R`10 per second: $\rho = 0.5$, $W = 100$ ms.`,
   R`16 per second: $\rho = 0.8$, $W = 250$ ms.`,
   R`19 per second: $\rho = 0.95$, $W = 1000$ ms. Three more requests per second made it four times slower.`,
   R`21 per second: more arrives than leaves. The queue grows until memory or patience runs out.`]],
 ['p', R`<b>Batching</b> on a GPU: collect requests for up to 5 ms and compute them together. If one request takes 20 ms alone and 16 together take 40 ms, throughput rises from 50 to 400 per second, for a slightly longer wait. For language models, <b>continuous batching</b> lets new requests join after each token.`],
 ['trap', R`An endless queue. It hides overload until all answers arrive too late to be useful. Limit the queue, answer “503, try later” quickly, and give each request a deadline.`],
 ['an', R`A supermarket with one till. At half load you hardly wait. Shortly before full load, one slow customer is enough to fill the shop.`],
 ['ck', { k: 'num', q: R`Service time 100 ms, 8 requests per second. What is the average response time in ms by the formula?`, a: 500, l: 'ms',
   hint: R`$\rho = 8\times0.1$`, sol: R`$\rho = 0.8$ and $100/(1-0.8) = 500$ ms.`, miss: [[100, R`That is the time without waiting.`], [125, R`Divide by $1-\rho = 0.2$, not by 0.8.`]] }]
]},
{ id: 'l12', lv: 3, title: 'What a public API still needs', goal: 'List what separates a practice API from a real one.', b: [
 ['p', R`Our API validates and predicts. Before strangers may use it, more is needed.`],
 ['p', R`<table class="t"><thead><tr><th>Topic</th><th>Minimum</th></tr></thead><tbody><tr><td>Who are you?</td><td>Login or key for each caller, revocable one by one</td></tr><tr><td>May you?</td><td>Rights per caller, checked on the server</td></tr><tr><td>How much?</td><td>Limits per minute, maximum size of a request</td></tr><tr><td>How long?</td><td>Timeouts on both sides; total time shorter than the caller’s patience</td></tr><tr><td>Again?</td><td>Retries only for safe requests, with growing and random pauses</td></tr><tr><td>What happened?</td><td>Request ID, model version, duration, status; no personal data</td></tr><tr><td>What changed?</td><td>Versioned address: <code>/v1/predict</code>; new fields optional</td></tr></tbody></table>`],
 ['rule', 'CORS is not a lock', R`<b>CORS</b> tells a browser which websites may read the answer. A program such as <code>curl</code> ignores it. So it protects users of browsers, but not your API. You still need authentication.`],
 ['ex', 'A retry storm', R`The service is slow. Each of 1,000 clients repeats its request up to 3 times at once.`, [
   R`Load rises from 1,000 to 4,000 requests, exactly when the service is weakest.`,
   R`Now it fails completely, and all clients repeat again.`,
   R`Remedy: pauses of 1, 2, 4 seconds with a random part, a limit of about 10% repeats overall, and quick refusal when overloaded.`]],
 ['trap', R`An open <code>/docs</code> page and open <code>/metrics</code> on the internet. Both tell strangers how you are built. Keep them inside.`],
 ['an', R`A shop needs more than a counter: a lock, opening hours, a queue barrier and a till receipt.`],
 ['ck', { k: 'choice', q: R`You set CORS so that only your website is allowed. A stranger calls the API with <code>curl</code>. What happens?`, o: [
   [R`They get an answer`, true, R`CORS is enforced by browsers, not by your server.`],
   [R`They are blocked`, false, R`Nothing checks who they are.`],
   [R`The model refuses`, false, R`The model does not know the caller.`]],
   hint: R`Who enforces CORS?`, sol: R`The browser. Add authentication.` }]
]}
  ],
  practice: [
   [1, R`Which is which: image or container? (a) has a digest, (b) has a writable layer, (c) is stored in a registry, (d) uses memory and processor time.`, R`Recipe or meal.`, R`(a) image, (b) container, (c) image, (d) container.`],
   [1, R`Which status code family fits: (a) the model file is missing, (b) distance is negative, (c) no login?`, R`Whose fault?`, R`(a) 5xx, for example 503. (b) 4xx: 422. (c) 4xx: 401.`],
   [1, R`Explain <code>-p 127.0.0.1:8092:8000</code>.`, R`Three parts.`, R`Only this computer may connect, to port 8092; the traffic goes to port 8000 inside the container.`],
   [2, R`A container starts and ends at once. <code>docker ps</code> shows nothing. How do you search?`, R`Also show stopped ones.`, R`<code>docker ps -a</code> shows the exit code, <code>docker logs NAME</code> the last output. A container lives only as long as its main process: a script that finishes, a wrong path or a missing variable ends it. For a look inside: <code>docker run --rm -it --entrypoint sh IMAGE</code>.`],
   [2, R`The API works in the container test but not from the host: “connection reset”. The log says “running on 127.0.0.1:8000”. Explain.`, R`Whose 127.0.0.1?`, R`The program listens only on the container’s own loopback address. Traffic from the host arrives on another interface and is refused. Start with <code>--host 0.0.0.0</code>, and keep the published side on <code>127.0.0.1</code>.`],
   [2, R`Write three tests for <code>/predict</code> that would catch a changed unit, a changed field name and a missing model.`, R`Known case, contract, start.`, R`(1) 1 km gives 7.0 with a tolerance of 0.001. (2) The answer has exactly the fields <code>model_version</code> and <code>prediction_minutes</code>, and the request with the old name gives 422. (3) Start the app with a wrong path and expect that the start fails, and does not first fail at a request.`],
   [3, R`A service has $S = 40$ ms and should have $W\le100$ ms. How many requests per second may one worker get? How many workers do you need for 90 per second, spread evenly?`, R`Solve $S/(1-\rho)\le100$.`, R`$1-\rho\ge0.4$, so $\rho\le0.6$ and $\lambda\le0.6/0.04 = 15$ per second. $90/15 = 6$ workers. (With one shared queue for all workers it is a little better.) Add one more so that the target also holds when one fails.`],
   [3, R`Your image has 6 GB, and a new Pod needs 3 minutes to pull it. Give four measures.`, R`Smaller, closer, earlier, separate.`, R`CPU build of the framework or only the runtime; multi-stage without compilers and caches; model weights out of the image into a volume or a fast store; keep the image on the nodes in advance; use the same base layers for all services so that nodes already have them; registry in the same region.`],
   [4, R`Prove Little’s law for a period that starts and ends with an empty system.`, R`Compute the area under “number of requests inside” in two ways.`, R`Let $N(t)$ be the number inside during $[0,T]$ and $n$ the number of arrivals. Each request adds its stay $W_i$ to the area, so $\int_0^T N(t)\,dt = \sum W_i$. Divide by $T$: the average number $L = \frac nT\cdot\frac{\sum W_i}{n} = \lambda W$. No assumption about randomness was used. That is why it is a good check of monitoring data: 200 per second at 0.25 s must mean about 50 requests inside.`],
   [4, R`Batching: a GPU needs $10+2b$ ms for $b$ requests (invented). Find the throughput for $b=1$, $8$, $32$ and the largest $b$ with a computing time of at most 50 ms. Why is the largest batch not always best?`, R`Throughput $b/(10+2b)$ per ms.`, R`$b=1$: $1/12$ per ms = 83 per second. $b=8$: $8/26$ = 308. $b=32$: $32/74$ = 432. The limit for growing $b$ is 500. $10+2b\le50$ gives $b\le20$ with $20/50$ = 400 per second. A larger batch makes each request wait for the whole batch and for collecting it. If only 100 per second arrive, a batch of 20 takes 200 ms just to fill. So limit both size <b>and</b> waiting time.`]
  ]
});
}
