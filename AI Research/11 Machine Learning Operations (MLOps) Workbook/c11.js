{
COURSE.push({
  id: 'c11', num: '11', title: 'Seeing what happens (Prometheus, Grafana)', blurb: 'Counters, rates, dashboards and alerts, and what none of them can tell you.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Metrics, logs and traces', goal: 'Choose the right kind of signal for a question.', b: [
 ['p', R`A running service can report in three ways.`],
 ['p', R`<table class="t"><thead><tr><th>Signal</th><th>What it is</th><th>Answers</th></tr></thead><tbody><tr><td><b>Metric</b></td><td>A number over time</td><td>How many? How fast? Since when?</td></tr><tr><td><b>Log</b></td><td>One entry per event</td><td>What exactly happened in this case?</td></tr><tr><td><b>Trace</b></td><td>The path of one request through all services, with times</td><td>Where was the time lost?</td></tr></tbody></table>`],
 ['rule', 'From wide to narrow', R`Metrics tell you <b>that</b> something is wrong, cheaply and quickly. Traces show <b>where</b>. Logs show <b>why</b>. A shared request ID connects them.`],
 ['p', R`<b>Prometheus</b> collects and stores metrics. <b>Grafana</b> draws them. Neither knows whether a prediction was true.`],
 ['an', R`A car: the speedometer is a metric, the logbook is a log, and the route on the map is a trace.`],
 ['trap', R`Trying to do everything with logs. Counting a million lines for each graph is slow and expensive. Count while it happens.`],
 ['ck', { k: 'choice', q: R`“Has the number of refused requests risen since yesterday?” Which signal?`, o: [
   [R`A metric`, true, R`A number over time.`],
   [R`A trace`, false, R`It shows a single request.`],
   [R`A single log entry`, false, R`One case does not show a development.`]],
   hint: R`Many cases or one?`, sol: R`Many, over time: a metric.` }]
]},
{ id: 'l2', lv: 1, title: 'Counter, gauge, histogram', goal: 'Choose the metric type.', b: [
 ['p', R`<table class="t"><thead><tr><th>Type</th><th>Behaviour</th><th>Example</th></tr></thead><tbody><tr><td><b>Counter</b></td><td>Only rises; starts at 0 again after a restart</td><td>Predictions, errors</td></tr><tr><td><b>Gauge</b></td><td>Goes up and down</td><td>Requests in progress, free memory, queue length</td></tr><tr><td><b>Histogram</b></td><td>Counts events in size classes (buckets)</td><td>Response time, predicted values</td></tr></tbody></table>`],
 ['p', R`<pre class="code"><code>from prometheus_client import Counter, Histogram

PRED = Counter("predictions_total",
               "Predictions made", ["result"])
TIME = Histogram("prediction_seconds",
                 "Time per prediction")

with TIME.time():
    result = model_says(row)
PRED.labels(result=result).inc()</code></pre>`],
 ['ex', 'A counter between two readings', R`Yesterday 120, today 150, without a restart.`, [
   R`$150-120 = 30$ predictions happened in between.`,
   R`Is the service busy <b>right now</b>? You cannot tell. All 30 may have been last night.`,
   R`The value 150 alone says nothing: it depends on when the process started.`]],
 ['rule', 'Names', R`Basic units: seconds, not milliseconds; bytes, not megabytes. Counters end in <code>_total</code>. Then everyone reads the graph correctly.`],
 ['trap', R`Using a gauge for “requests in the last minute” that the program resets itself. Whoever reads it at the wrong moment sees too little. Count upwards, and let Prometheus calculate the rate.`],
 ['an', R`Counter: the kilometre reading of a car. Gauge: the fuel level. Histogram: how many trips were short, medium or long.`],
 ['ck', { k: 'choice', q: R`“How many requests are being processed at this moment?” Which type?`, o: [
   [R`Gauge`, true, R`It rises and falls.`],
   [R`Counter`, false, R`A counter never falls while running.`],
   [R`Histogram`, false, R`It would show how the values are spread.`]],
   hint: R`Can the number get smaller?`, sol: R`Yes, so a gauge.` }]
]},
{ id: 'l3', lv: 2, title: 'Labels, and why too many are dangerous', goal: 'Count time series and avoid a flood.', b: [
 ['p', R`The program offers its metrics as text at <code>/metrics</code>: <pre class="code"><code>predictions_total{result="positive"} 2.0
predictions_total{result="negative"} 1.0</code></pre> The part in braces is a <b>label</b>. Each different combination of name and labels is its own <b>time series</b>. Here there are two.`],
 ['rule', 'Multiply', R`Number of series = product of the numbers of values of all labels (as far as the combinations occur). Each series costs memory in Prometheus, even if it is never looked at.`],
 ['ex', 'Harmless and harmful', R`One counter with labels.`, [
   R`2 results × 5 versions × 3 regions = 30 series. Fine.`,
   R`In addition the customer number with 100,000 values: 3 million series. Prometheus runs out of memory.`,
   R`A histogram multiplies again: 12 buckets give 12 series, plus sum and count.`]],
 ['p', R`So never use as a label: customer IDs, request IDs, full addresses with parameters, prompts, exact values. These belong in logs.`],
 ['trap', R`Error messages as a label. “Timeout after 1.032 s”, “Timeout after 1.047 s”, … every text is a new series. Use a short list of error kinds.`],
 ['an', R`Drawers in a cupboard. One per kind of screw is useful. One per screw is a disaster.`],
 ['ck', { k: 'num', q: R`Labels: 3 results, 4 model versions, 10 regions. How many series does one counter have at most?`, a: 120, l: 'series',
   hint: R`Multiply.`, sol: R`$3\times4\times10 = 120$.`, miss: [[17, R`Combinations are multiplied, not added.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Prometheus fetches', goal: 'Set up a scrape target and read up.', b: [
 ['p', R`Prometheus asks each <b>target</b> at regular intervals: “your numbers, please”. One such request is a <b>scrape</b>.`],
 ['p', R`<pre class="code"><code>global:
  scrape_interval: 15s
scrape_configs:
  - job_name: practice
    static_configs:
      - targets: ["127.0.0.1:9118"]</code></pre>`],
 ['ex', 'Watch a counter', R`The program has recorded positive twice and negative once.`, [
   R`<code>sum(practice_predictions_total)</code> gives <b>3</b>.`,
   R`You record one more positive. Directly after the next successful scrape the query gives <b>4</b>. Until then it still says 3.`,
   R`You stop the program. The next scrape fails, and <code>up{job="practice"}</code> becomes <b>0</b>.`,
   R`Prometheus itself keeps running, and the old values stay stored.`]],
 ['rule', 'up', R`Prometheus writes this value itself for each target: <code>1</code> = the last scrape worked, <code>0</code> = it failed. It says something about the <b>way to the numbers</b>, not about the quality of the service.`],
 ['p', R`Scraping is not a full protocol. What happens between two scrapes is only visible in sums. If a process lives for 5 seconds and is never scraped, its counts are lost.`],
 ['trap', R`Confusing “rate 0” with “no data”. A quiet service has <code>up = 1</code> and a rate of 0. A dead one has <code>up = 0</code>. On a graph both can look like an empty line.`],
 ['an', R`A nurse who takes the temperature every 15 minutes. If the room is locked, that is a different message from “36.8 degrees”.`],
 ['ck', { k: 'choice', q: R`<code>up = 1</code>, and the rate of predictions is 0. What do you know?`, o: [
   [R`The service is reachable for Prometheus, and nobody asks it for predictions`, true, R`Whether that is normal depends on the time of day.`],
   [R`The service is dead`, false, R`Then up would be 0.`],
   [R`The predictions are wrong`, false, R`There are none.`]],
   hint: R`Two measurements, two statements.`, sol: R`Reachable and quiet. Check whether requests get lost on the way before they arrive.` }]
]},
{ id: 'l5', lv: 2, title: 'From a counter to a speed: rate', goal: 'Compute a rate by hand, with a restart in the middle.', b: [
 ['p', R`<code>rate(predictions_total[5m])</code> means: average increase <b>per second</b> over the last five minutes.`],
 ['ex', 'With a restart', R`Values every minute: 120, 150, 10, 40.`, [
   R`Steps: $150-120 = 30$. Then the value <b>falls</b> to 10: that can only be a restart. The counter began at 0, so 10 events are certain. Then $40-10 = 30$.`,
   R`Sum: $30+10+30 = 70$ in 180 seconds.`,
   R`Rate: $70/180 = 0.39$ per second, or 23 per minute.`,
   R`What happened between the last scrape and the crash is lost. So 70 is a lower limit.`]],
 ['viz', 'rate', 'Move “now” over the restart. Compare the high counter value with the rate at minutes 5 to 7.'],
 ['rule', 'Choose the window', R`At least two values must lie in the window, otherwise there is no result. A good rule: four times the scrape interval or more. A short window jumps, a long one reacts slowly. Prometheus also extrapolates to the edges of the window. That is why <code>increase</code> can give 30.4 in place of 30.`],
 ['p', R`After a full window without new events the rate is 0, although the counter still shows a large number.`],
 ['trap', R`Using <code>rate</code> on a gauge such as memory. Every fall looks like a restart to it, and the result is nonsense. For gauges use <code>delta</code> or <code>deriv</code>, or the value itself.`],
 ['an', R`Average speed = difference of the kilometre reading divided by time. The reading alone does not tell you whether the car is moving.`],
 ['ck', { k: 'num', q: R`Values every minute: 80, 100, 5, 25. How many events are certain in these three minutes?`, a: 45, l: 'events',
   hint: R`$20$, then a restart, then $20$.`, sol: R`$20+5+20 = 45$.`, miss: [[40, R`After the restart the 5 also counts.`], [-55, R`Last minus first ignores the restart.`]] }]
]},
{ id: 'l6', lv: 3, title: 'First the rate, then the sum', goal: 'Explain why the order matters with several copies.', b: [
 ['p', R`Two copies of the service each have their own counter. You want the total speed.`],
 ['ex', 'Both orders', R`A: 100, 130, 5, 35 (one restart). B: 200, 210, 220, 230.`, [
   R`<b>Correct</b>: each one alone. A: $30+5+30 = 65$. B: $30$. Together $95$.`,
   R`<b>Wrong</b>: add first. Sums: 300, 340, 225, 265.`,
   R`The fall from 340 to 225 looks like a restart of <b>everything</b>: $40+225+40 = 305$.`,
   R`Three times too many. On the graph you see a peak that never happened.`]],
 ['rule', 'Order', R`<code>sum(rate(predictions_total[5m]))</code>. Never the reverse. More generally: calculate per series first, combine afterwards.`],
 ['p', R`Keep what you want to compare: <code>sum by (version) (rate(…))</code> gives one line per model version. For an error share, divide two sums: <pre class="code"><code>sum(rate(http_requests_total{code=~"5.."}[5m]))
/
sum(rate(http_requests_total[5m]))</code></pre>`],
 ['trap', R`Averaging the error shares of the copies. One copy with 2 requests and 1 error (50%) and one with 998 requests and 0 errors: average 25%, real value 0.1%.`],
 ['an', R`Two drivers each reset their trip meter whenever they like. First calculate how far each has driven, then add.`],
 ['ck', { k: 'num', q: R`Copy A: 900 requests, 9 errors. Copy B: 100 requests, 11 errors. What is the total error share in percent?`, a: 2, l: '%',
   hint: R`All errors over all requests.`, sol: R`$20/1000 = 2\%$.`, miss: [[6, R`That is the average of 1% and 11%.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Response times: percentiles from buckets', goal: 'Estimate p95 from a histogram and know its error.', b: [
 ['p', R`The average hides the slow ones. <b>p95</b> is the time that 95% of requests stay below. A histogram counts how many requests were at most 0.1 s, at most 0.25 s, and so on. The counts are <b>cumulative</b>.`],
 ['ex', 'Compute p95', R`100 requests: ≤ 0.1 s: 60; ≤ 0.25 s: 90; ≤ 0.5 s: 98; all: 100.`, [
   R`The 95th request is wanted. 90 lie up to 0.25 s, 98 up to 0.5 s. So it is in the third class.`,
   R`Prometheus assumes that the 8 requests of this class are spread evenly.`,
   R`$0.25+0.25\times\dfrac{95-90}{98-90} = 0.25+0.156 = 0.406$ s.`,
   R`The truth lies somewhere between 0.25 and 0.5. You know no more.`]],
 ['p', R`<pre class="code"><code>histogram_quantile(0.95,
  sum by (le) (
    rate(prediction_seconds_bucket[5m])))</code></pre> The label <code>le</code> (“less or equal”) must be kept when adding.`],
 ['rule', 'Percentiles cannot be averaged', R`The mean of two p95 values is not the p95 of both together. Buckets, however, can be added. That is their advantage: add the buckets of all copies, then calculate once.`],
 ['p', R`Place bucket borders where decisions are made. If your target is 300 ms, then 0.3 must be a border. Newer “native histograms” choose fine borders themselves.`],
 ['trap', R`p99 lies in the open last class (over 0.5 s). Prometheus then answers with 0.5, the highest known border. A flat line at exactly a border means: “I cannot see any further”.`],
 ['an', R`Sorting letters by size into five boxes. Later you know the box, not the exact size.`],
 ['ck', { k: 'num', q: R`Same table. What is p75 in seconds? Give 3 decimals.`, a: 0.175,
   hint: R`Between 60 and 90, class 0.1 to 0.25.`, sol: R`$0.1+0.15\times\frac{75-60}{30} = 0.175$ s.`, miss: [[0.25, R`That is the upper border. Go half-way through the class.`], [0.188, R`Start at 60 requests, not at 0.`]] }]
]},
{ id: 'l8', lv: 2, title: 'A dashboard that answers questions', goal: 'Plan panels, and find out why one is empty.', b: [
 ['p', R`Grafana stores no measurements. It asks a <b>data source</b> and draws the answer. Good dashboards begin with questions, not with available metrics.`],
 ['p', R`<table class="t"><thead><tr><th>Question</th><th>Query</th><th>Unit</th></tr></thead><tbody><tr><td>Is the target reachable?</td><td><code>up{job="prediction"}</code></td><td>0 or 1</td></tr><tr><td>How much is going on?</td><td><code>sum(rate(predictions_total[5m]))</code></td><td>per second</td></tr><tr><td>How many fail?</td><td>errors ÷ all</td><td>%</td></tr><tr><td>How slow is it?</td><td>p50, p95, p99</td><td>seconds</td></tr><tr><td>How full is it?</td><td>queue, memory</td><td>number, %</td></tr></tbody></table>`],
 ['rule', 'Four signals for every service', R`<b>Traffic, errors, response time, saturation.</b> These belong at the top. For ML add: model version, share of missing inputs, distribution of predictions.`],
 ['ex', 'The panel is empty', R`Prometheus has the data, Grafana shows nothing.`, [
   R`Ask Prometheus directly with the same query. If it answers, the metric is fine.`,
   R`Compare: data source, <b>label filters</b> (is it still <code>job="predictions"</code> with an s?), time range, time zone.`,
   R`Address: <code>http://127.0.0.1:9090</code> is seen from the <b>Grafana server</b>. In a container this is the container itself, not Prometheus.`]],
 ['trap', R`Forty panels on one page. In an emergency nobody finds anything. One overview page, and one detail page per topic. Mark each release as a vertical line: most faults begin there.`],
 ['an', R`An aircraft cockpit: the few vital instruments are in front of you, the rest is at the side.`],
 ['ck', { k: 'choice', q: R`Grafana runs in a container, Prometheus directly on the host. Data source: <code>http://127.0.0.1:9090</code>. Result?`, o: [
   [R`Grafana does not find Prometheus`, true, R`127.0.0.1 is the Grafana container itself.`],
   [R`It works, because both are on the same computer`, false, R`They do not share the loopback address.`],
   [R`It works only at night`, false, R`The time does not matter.`]],
   hint: R`Whose 127.0.0.1?`, sol: R`Use an address that is reachable from the Grafana container.` }]
]},
{ id: 'l9', lv: 2, title: 'Three paths, three faults', goal: 'Diagnose a broken monitoring path.', b: [
 ['p', R`Predictions work, but the dashboard stands still. Is the service broken? There are three separate paths: <b>client → service</b>, <b>Prometheus → /metrics</b>, <b>Grafana → Prometheus</b>. Each can break alone.`],
 ['p', R`The findings: the Pod is ready; the Service has a target on port 8000; <code>/predict</code> answers 200 with the right result; <code>/metrics</code>, called from the monitoring Pod, gives 200 with numbers; the Prometheus target is <b>down with 404</b>. The configuration: <pre class="code"><code>- job_name: prediction
  metrics_path: /stats
  static_configs:
    - targets: ["predictions.ml-lab.svc:8000"]</code></pre>`],
 ['ex', 'Solve it', R`Which setting contradicts the findings?`, [
   R`404 means: the server was found and answered, but the path does not exist. So network, name and port are right.`,
   R`<code>/metrics</code> works, and <code>/stats</code> is configured. Smallest repair: <code>metrics_path: /metrics</code>, or delete the line, because that is the default.`,
   R`Changing the file is not enough. The <b>running</b> Prometheus must load it (restart, or reload if enabled).`,
   R`Proof: on the “Targets” page the right address, a new time for the last scrape, no error, and <code>up{job="prediction"} = 1</code>.`]],
 ['ex', 'The counter stays at 12', R`After the repair, <code>predictions_total</code> shows 12 for several scrapes. Is the collection stuck?`, [
   R`Not necessarily. If nobody asks for a prediction, 12 is correct.`,
   R`Test: send <b>one</b> prediction. After the next scrape it must say 13.`,
   R`If it does, everything works. If not, compare the value at <code>/metrics</code> itself: does it say 13 there? Then the scrape is the problem. Still 12? Then the program does not count.`]],
 ['rule', 'Halve the path', R`Look in the middle: at <code>/metrics</code>. Is the number right there, search towards Prometheus and Grafana. Is it wrong there, search in the program.`],
 ['trap', R`Restarting the prediction service because the dashboard is empty. You interrupt the only thing that worked.`],
 ['ck', { k: 'choice', q: R`Target down with “connection refused”, not 404. Where do you look first?`, o: [
   [R`Port and address: nobody is listening there`, true, R`With 404 somebody did answer.`],
   [R`metrics_path`, false, R`A wrong path gives 404, not a refused connection.`],
   [R`The Grafana query`, false, R`Grafana is not involved in scraping.`]],
   hint: R`Did a server answer?`, sol: R`No answer means port, address, network rule or a stopped process.` }]
]},
{ id: 'l10', lv: 3, title: 'Many copies: find each one', goal: 'Collect metrics from each replica.', b: [
 ['p', R`Three copies stand behind one Service address. Prometheus scrapes this <b>one</b> address. Each time, a different copy may answer.`],
 ['ex', 'A jumping counter', R`The real counters are 500, 80 and 300.`, [
   R`Scrapes return, by chance, 500, 80, 300, 500, …`,
   R`Prometheus sees one series that falls again and again. It takes each fall for a restart.`,
   R`Steps: 80 (fall), 220, 200: invented increases, although nothing happened.`,
   R`And if a copy dies, the others hide it: <code>up</code> stays 1.`]],
 ['rule', 'One target per copy', R`With <b>service discovery</b> Prometheus asks Kubernetes for the list of addresses (<code>kubernetes_sd_configs</code>, role <code>endpointslice</code> or <code>pod</code>) and scrapes each one. Each gets its own label <code>instance</code> or <code>pod</code>. Then: calculate per copy, add afterwards.`],
 ['p', R`With the <b>Prometheus Operator</b> you write a <code>ServiceMonitor</code>. The Operator reads it and produces the configuration. Prometheus itself does not know this object. If a target is missing, check: does the label of the ServiceMonitor match what the Prometheus object selects? Is the namespace included? Does the <b>name</b> of the port match?`],
 ['p', R`Short jobs, such as nightly training, may be finished before anyone scrapes them. Let them push their final numbers to a <b>Pushgateway</b>, or write them to MLflow.`],
 ['trap', R`Several worker processes inside one container have the same problem in small: <code>/metrics</code> is answered by one of them. The Python library has a multi-process mode for this. Simpler: one process per container and more Pods.`],
 ['an', R`Asking “how much money is in the till?” in a shop with three tills. You must ask each till.`],
 ['ck', { k: 'choice', q: R`5 copies, one Service address as the only target. One copy crashes. What does <code>up</code> show?`, o: [
   [R`1, because another copy answers`, true, R`The failure stays hidden.`],
   [R`0, because one copy is missing`, false, R`Only the one address is tested.`],
   [R`0.8`, false, R`up is 0 or 1 per target.`]],
   hint: R`How many targets are there?`, sol: R`One. Make five of it with service discovery.` }]
]},
{ id: 'l11', lv: 2, title: 'Alerts: failed is not missing', goal: 'Write two rules for two different conditions.', b: [
 ['p', R`A dashboard only helps if someone looks. An <b>alert</b> speaks up by itself. Two cases need two rules.`],
 ['p', R`<pre class="code"><code>groups:
- name: prediction-health
  rules:
  - alert: ScrapeFailed
    expr: up{job="prediction"} == 0
    for: 2m
  - alert: NoPredictionTargets
    expr: absent(up{job="prediction"})
    for: 2m</code></pre>`],
 ['ex', 'Why the first rule is silent when everything has gone', R`The whole job disappears, for example because of a wrong label.`, [
   R`There is no series <code>up{job="prediction"}</code> any more, not even with the value 0.`,
   R`“Give me all series with the value 0” returns an <b>empty</b> result. No result, no alert. <code>ScrapeFailed</code> stays silent.`,
   R`<code>absent(…)</code> turns this round: it returns a 1 exactly when nothing is found. <code>NoPredictionTargets</code> fires.`,
   R`Neither notices if 1 of 5 copies <b>disappears</b>. For that you need a comparison with the wished number.`]],
 ['rule', 'for', R`The condition must hold without a break for this long. Until then the alert is <code>pending</code>, afterwards <code>firing</code>. One good value in between, and the clock starts again.`],
 ['viz', 'alertfor', 'Play through the five cases with “for” set to 0, 2 and 4 minutes.'],
 ['trap', R`A typing error in the job name inside <code>absent</code>. The series with this name never existed, so the alert fires forever, until somebody mutes it, and then also misses the real case.`],
 ['an', R`A smoke detector that sounds in case of smoke, and a different message when the detector itself is no longer there.`],
 ['ck', { k: 'choice', q: R`All targets of the job have vanished from Prometheus. Which rule fires?`, o: [
   [R`<code>absent(up{job="prediction"})</code>`, true, R`It answers exactly when no series is found.`],
   [R`<code>up{job="prediction"} == 0</code>`, false, R`Without a series there is nothing to compare.`],
   [R`Both`, false, R`Only the second condition is met.`]],
   hint: R`Does a value 0 exist?`, sol: R`No series, so only absent answers.` }]
]},
{ id: 'l12', lv: 3, title: 'Test your alerts', goal: 'Read a rule test and predict failures after a change.', b: [
 ['p', R`An alert that never fires could be perfect or broken. <code>promtool</code>, which comes with Prometheus, plays invented values through the rules, without a server and without waiting.`],
 ['p', R`<pre class="code"><code>rule_files: [alerts.yml]
evaluation_interval: 1m
tests:
- name: failed scrape
  interval: 1m
  input_series:
  - series: 'up{job="prediction",instance="app:8000"}'
    values: '0+0x4'
  alert_rule_test:
  - eval_time: 1m
    alertname: ScrapeFailed
    exp_alerts: []
  - eval_time: 2m
    alertname: ScrapeFailed
    exp_alerts:
    - exp_labels:
        job: prediction
        instance: app:8000</code></pre> <code>0+0x4</code> means: start at 0, add 0, four more times. That is five zeros, for minutes 0 to 4. Start: <code>promtool test rules test.yml</code>.`],
 ['ex', 'Change “for” to 4 minutes', R`The tests contain three cases: healthy, failed, job missing. The tests stay unchanged. Which expectations fail?`, [
   R`Healthy, minute 3: expected nothing. Still right ✓.`,
   R`Failed, minute 1: expected nothing ✓. Minute 2: expected <b>firing</b>, but now it is still pending. <b>Fails ✗.</b>`,
   R`Missing, minute 2: <code>ScrapeFailed</code> silent ✓. <code>NoPredictionTargets</code> expected firing, still pending. <b>Fails ✗.</b>`,
   R`So exactly the two expectations “fires at minute 2” fail. That is what the test is for: it protects the decision “two minutes”.`]],
 ['rule', 'What the test does not show', R`It tests the rules against invented values. Whether your real labels look like this, whether the message reaches a phone, and whether anybody reacts, needs a real trial alarm. Sending is done by <b>Alertmanager</b>, which has its own configuration.`],
 ['p', R`In reality a vanished target is not noticed at once. When a scrape no longer finds it, its series are marked as ended. Otherwise a value counts as current for up to 5 minutes. So “2 minutes” begins only after that.`],
 ['trap', R`Testing only the case in which it should fire. The case in which it must stay silent is just as important.`],
 ['an', R`A fire drill: you do not wait for a fire to find out whether the siren works.`],
 ['ck', { k: 'num', q: R`Failure from minute 0 on, evaluation every minute, <code>for: 3m</code>. At which minute does the alert fire for the first time?`, a: 3, l: 'minute',
   hint: R`With 2m it was minute 2.`, sol: R`At minute 3 the condition has held for 3 minutes.` }]
]},
{ id: 'l13', lv: 4, title: 'Objectives and burn rate', goal: 'Compute an error budget and set alerts by it.', b: [
 ['p', R`100% is the wrong goal: it costs endlessly and forbids every change. Agree on an <b>objective</b> (SLO), for example “99.9% of requests in 30 days succeed within 300 ms”. The remaining 0.1% is your <b>error budget</b>.`],
 ['rule', 'Burn rate', R`$$\text{burn rate}=\frac{\text{current error share}}{\text{allowed error share}}$$At 1 the budget lasts exactly 30 days. At 14.4 it lasts $30/14.4 = 2.1$ days, and one hour uses up 2%.`],
 ['viz', 'burn', 'Set the objective to 99.9% and the errors to 0.1%, 0.6% and 1.4%.'],
 ['p', R`A proven set of rules from Google’s SRE workbook for 99.9%: <table class="t"><thead><tr><th>Reaction</th><th>Long window</th><th>Short window</th><th>Burn rate</th><th>Budget used</th></tr></thead><tbody><tr><td>Wake someone</td><td>1 h</td><td>5 min</td><td>14.4</td><td>2%</td></tr><tr><td>Wake someone</td><td>6 h</td><td>30 min</td><td>6</td><td>5%</td></tr><tr><td>Ticket</td><td>3 days</td><td>6 h</td><td>1</td><td>10%</td></tr></tbody></table> <b>Both</b> windows must be above the limit. The long one proves that it matters, the short one that it is still going on.`],
 ['ex', 'Where does 14.4 come from?', R`You want to be woken when 2% of the monthly budget is used in one hour.`, [
   R`30 days have $720$ hours. At burn rate 1, one hour uses $1/720$ of the budget.`,
   R`For 2%: $0.02\times720 = 14.4$ ✓`,
   R`For 5% in 6 hours: $0.05\times720/6 = 6$ ✓. For 10% in 3 days: $0.10\times720/72 = 1$ ✓`]],
 ['trap', R`Alerts on causes: “CPU over 80%”. Perhaps nobody suffers. Wake people for <b>symptoms</b> that users feel, and show causes on the dashboard.`],
 ['an', R`Pocket money for a month. Spending half on the first day is not yet forbidden, but it is a reason for a talk.`],
 ['ck', { k: 'num', q: R`Objective 99.5%, currently 3% errors. What is the burn rate?`, a: 6,
   hint: R`Allowed: 0.5%.`, sol: R`$3/0.5 = 6$. The budget is gone after 5 days.`, miss: [[3, R`Divide by the allowed share.`], [30, R`Allowed are 0.5%, not 0.1%.`]] }]
]},
{ id: 'l14', lv: 4, title: 'Alerts that people still take seriously', goal: 'Design alerting for a team, with quality signals in the right place.', b: [
 ['p', R`If the phone rings ten times a night without reason, it is ignored on the eleventh, the real one.`],
 ['rule', 'Four questions for each alert', R`Is a user affected, or about to be? Can someone do something <b>now</b>? Is it urgent? Is there a guide with first steps? If one answer is no, it becomes a ticket or a panel, not a call.`],
 ['p', R`<table class="t"><thead><tr><th>Signal</th><th>Reaction</th></tr></thead><tbody><tr><td>Burn rate high</td><td>Call</td></tr><tr><td>No targets for a job that must exist</td><td>Call</td></tr><tr><td>Unknown categories jump from 0% to 30%</td><td>Call during the day; often a client fault</td></tr><tr><td>Input drift slowly rising</td><td>Ticket</td></tr><tr><td>Measured accuracy below the limit (labels 30 days old)</td><td>Ticket with investigation</td></tr></tbody></table>`],
 ['ex', 'The share of positive predictions rises from 10% to 18%', R`Does that mean lower accuracy?`, [
   R`No. Perhaps more interested customers are really coming, for example after an advertisement.`,
   R`Or an input is broken, or a new model version has another threshold.`,
   R`So: look at version and inputs, and take a sample of cases for a manual check. The metric shows a <b>change</b>, not a mistake.`]],
 ['p', R`Alertmanager helps against floods: it <b>groups</b> 50 Pods with the same fault into one message, <b>suppresses</b> follow-on alerts while the main cause is active, and mutes during planned work. One more check is needed: who notices if Prometheus itself is dead? An alert that <b>always</b> fires is sent to an outside service. If it stops coming, that service calls.`],
 ['trap', R`Calculating a complicated query anew in each panel and each alert. Store the result with a <b>recording rule</b>. It is faster, and all use the same number.`],
 ['an', R`The boy who cried wolf. Trust in alerts is also a budget.`],
 ['ck', { k: 'choice', q: R`Which of these should wake somebody at 3 a.m.?`, o: [
   [R`5% of requests have been failing for 10 minutes, with an objective of 99.9%`, true, R`Burn rate 50, users are affected now.`],
   [R`CPU at 85%, response times normal`, false, R`No user feels anything.`],
   [R`The input drift value rose from 0.08 to 0.12`, false, R`It can wait until morning.`]],
   hint: R`Who suffers right now?`, sol: R`Failing requests. The other two belong on a dashboard or in a ticket.` }]
]}
  ],
  practice: [
   [1, R`Counter, gauge or histogram? (a) errors, (b) temperature of a GPU, (c) time per request, (d) queue length.`, R`Can it fall? Is the spread interesting?`, R`(a) counter, (b) gauge, (c) histogram, (d) gauge.`],
   [1, R`A counter says 5,000 at 10:00 and 5,600 at 10:10, without a restart. Rate per second?`, R`600 in 600 seconds.`, R`$600/600 = 1$ per second.`],
   [1, R`What does <code>up = 0</code> mean, and what does it not mean?`, R`Path to the numbers.`, R`The last scrape of this target failed. It does not prove that users get no predictions: perhaps only <code>/metrics</code> or the network path of Prometheus is broken.`],
   [2, R`Readings every 30 s: 40, 70, 100, 20, 50. Compute the certain increase and the rate per second.`, R`One restart.`, R`$30+30+20+30 = 110$ in 120 s: $0.92$ per second.`],
   [2, R`Write the PromQL query for “refused requests (code 422) as a share of all, per client version, over 10 minutes”.`, R`Two sums with the same by.`, R`<code>sum by (client_version) (rate(http_requests_total{code="422"}[10m])) / sum by (client_version) (rate(http_requests_total[10m]))</code>. The label must have few values. A client version with no 422 at all does not appear in the result.`],
   [2, R`The objective is 99% in 30 days, with 2 million requests. How many may fail? After 10 days 9,000 have failed (and a third of the traffic is over). How do you stand?`, R`1% of 2 million.`, R`20,000 may fail. After a third of the time $6{,}667$ would be on plan. 9,000 is a burn rate of $1.35$: the budget would be used up after about 22 days. Reason for a ticket, and for caution with risky releases.`],
   [3, R`Buckets: ≤ 0.2 s: 700; ≤ 0.5 s: 940; ≤ 1 s: 990; all: 1000. Estimate p90 and p99. Your target is “95% under 0.3 s”. Can you check it?`, R`Rank 900 and 990.`, R`p90: $0.2+0.3\times\frac{900-700}{240} = 0.45$ s. p99: rank 990 is exactly the border, $1.0$ s. The target cannot be checked: 0.3 is not a border. You only know that between 70% and 94% are under 0.3 s, so it is certainly missed here, because even at 0.5 s only 94% are reached. Add a border at 0.3.`],
   [3, R`A dashboard shows an error share of 0% during an outage in which the load balancer reached no Pod. Explain, and suggest a better place to measure.`, R`Who counts?`, R`The service counts errors only for requests that arrive. If none arrive, it has 0 errors (or 0 divided by 0, no data). Measure where the users are: at the load balancer, and in addition with artificial requests from outside every minute. The service’s own metrics help afterwards to find the cause.`],
   [4, R`Derive the burn-rate limit for “alert when a share $b$ of the budget of $D$ days is used up in $h$ hours”. Then: how long does it take until the alert “14.4 over 1 h” fires in a total failure with an objective of 99.9%?`, R`Budget per hour at rate 1.`, R`At rate $r$, $h$ hours use $\frac{r\,h}{24D}$ of the budget. Set equal to $b$: $r = \frac{24Db}{h}$. In a total failure the error share is 100%, a burn rate of 1000. The mean over one hour reaches 14.4 after the share $14.4/1000$ of the hour, that is 52 seconds. The short window of 5 minutes reaches it after about 4 seconds. So the long window decides: about one minute, plus scrape and evaluation time.`],
   [4, R`Your service has 200 Pods, 10 model versions, 20 countries, and a histogram with 15 series per combination. (a) Count the series. (b) Reduce to under 20,000 without losing the overview.`, R`Which question needs which label?`, R`(a) At most $200\times10\times20\times15 = 600{,}000$ (each Pod usually serves only one version, so $200\times20\times15 = 60{,}000$). (b) Nobody needs the response time per Pod <b>and</b> country. Keep two metrics: a histogram per Pod and version ($200\times15 = 3{,}000$) and one counter per country, version and result (for example $20\times10\times3 = 600$ combinations; per Pod $200\times20\times3 = 12{,}000$). Together 15,000. Add up over Pods with recording rules, keep raw data for a short time and the sums for long, and look at details per request in logs or traces.`]
  ]
});
}
