{
COURSE.push({
  id: 'c9', num: '9', title: 'Automatic checks and releases (CI/CD, AWS)', blurb: 'Let a machine run the checks, build once, and switch traffic only with evidence.',
  lessons: [
{ id: 'l1', lv: 1, title: 'CI, CD and why people forget', goal: 'Explain what runs automatically at which moment.', b: [
 ['p', R`You wrote tests. On a stressful Friday nobody runs them. <b>Continuous integration</b> (CI) runs them on every change, on a clean computer, without being asked. <b>Continuous delivery</b> (CD) then builds a release that could go live at any time, and with continuous <b>deployment</b> it does go live automatically.`],
 ['p', R`<table class="t"><thead><tr><th>Moment</th><th>What runs</th></tr></thead><tbody><tr><td>Pull request</td><td>Quick checks: format, unit tests, data contract, a tiny training run</td></tr><tr><td>After the merge</td><td>Build the image, slower tests, store by digest</td></tr><tr><td>Release</td><td>Start beside the old version, check, switch traffic</td></tr><tr><td>Schedule or new data</td><td>Full training, evaluation, gate</td></tr></tbody></table>`],
 ['rule', 'What a green check means', R`“<b>These</b> checks passed for <b>this</b> commit.” Not more. It says nothing about checks that do not exist, or about a commit that came later.`],
 ['an', R`A seat-belt warning in a car. It does not drive better than you. It just never forgets.`],
 ['trap', R`A clean computer finds what yours hides: a file that was never committed, a package you installed by hand, a path that exists only for you. “But it runs on my machine” is exactly the fault that CI reports.`],
 ['ck', { k: 'choice', q: R`CI is green for commit A. You push commit B, and its check is still running. What do you know about B?`, o: [
   [R`Nothing yet`, true, R`Each commit needs its own result.`],
   [R`It is fine, because A was fine`, false, R`B contains changes that A did not have.`],
   [R`It is broken, or it would be green`, false, R`It is not finished yet.`]],
   hint: R`Which commit does the green check belong to?`, sol: R`Only to A.` }]
]},
{ id: 'l2', lv: 1, title: 'A test that catches the unit mistake', goal: 'Write small tests and predict which one fails.', b: [
 ['p', R`<pre class="code"><code># predictor.py
def predict(distance_km):
    if distance_km &lt; 0:
        raise ValueError("distance must be &gt;= 0")
    return 5 + 2 * distance_km</code></pre> <pre class="code"><code># test_predictor.py
import unittest
from predictor import predict

class TestPredict(unittest.TestCase):
    def test_zero(self):
        self.assertEqual(predict(0), 5)
    def test_one_kilometre(self):
        self.assertEqual(predict(1), 7)
    def test_negative(self):
        with self.assertRaises(ValueError):
            predict(-1)</code></pre> Run them with <code>python -m unittest</code>.`],
 ['ex', 'Someone adds “/ 1000”', R`The last line becomes <code>return 5 + 2 * distance_km / 1000</code>.`, [
   R`<code>test_zero</code>: $5+0 = 5$. Still passes!`,
   R`<code>test_one_kilometre</code>: $5+0.002 = 5.002$ in place of 7. <b>Fails.</b>`,
   R`<code>test_negative</code>: the check comes before the calculation. Still passes.`,
   R`Two of three tests cannot see the fault. The value 0 is a poor test for a factor, because $0$ times anything is $0$.`]],
 ['rule', 'Choose telling cases', R`A normal case with a result you worked out <b>by hand</b>, a boundary, and a refusal. Ask of each test: which mistake would make it fail? If you cannot name one, the test is decoration.`],
 ['trap', R`Copying the program’s output into the test as “expected”. You then test that the program does what it does, including its faults.`],
 ['an', R`Checking a scale with an empty tray shows only that it shows zero. Put a known weight on it.`],
 ['ck', { k: 'num', q: R`Someone changes the 5 to 6 (and nothing else). How many of the three tests fail?`, a: 2, l: 'tests',
   hint: R`Calculate 0 km and 1 km.`, sol: R`$6\ne5$ and $8\ne7$: two fail. The negative case still raises the error.`, miss: [[3, R`The refusal does not depend on the constant.`], [1, R`Zero kilometres also contains the constant.`]] }]
]},
{ id: 'l3', lv: 2, title: 'A GitHub Actions workflow', goal: 'Read a workflow file line by line.', b: [
 ['p', R`A file in <code>.github/workflows/</code> tells GitHub what to run and when: <pre class="code"><code>name: checks
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.12"
      - run: python -m unittest</code></pre>`],
 ['p', R`<b>on</b>: the events. <b>permissions</b>: what the automatic token may do; here only read. A <b>job</b> runs on a fresh virtual computer. <b>Steps</b> run in order. <code>uses</code> takes a ready-made action, <code>run</code> executes a command. The job is red as soon as a command ends with a code other than 0.`],
 ['rule', 'Version numbers in quotation marks', R`Write <code>"3.12"</code> and <code>"3.10"</code>. Without quotation marks YAML reads <code>3.10</code> as the number 3.1.`],
 ['ex', 'Make it faster', R`The job takes 9 minutes, 6 of them for installing.`, [
   R`Cache packages: <code>cache: pip</code> in setup-python. Installing falls to about one minute.`,
   R`Split jobs that do not depend on each other. They run at the same time.`,
   R`Cancel outdated runs: a <code>concurrency</code> group per branch with <code>cancel-in-progress: true</code>. Not for deployments, where cancelling halfway may leave a mess.`]],
 ['trap', R`Leaving out <code>permissions</code>. Depending on the settings of the repository, the token may then also write. Start with read, and add rights only to the job that needs them.`],
 ['an', R`A checklist for a very obedient assistant who starts in an empty room each time.`],
 ['ck', { k: 'choice', q: R`A step prints “3 tests failed” but ends with exit code 0. What colour is the job?`, o: [
   [R`Green`, true, R`Unfortunately. Only the exit code counts.`],
   [R`Red`, false, R`GitHub does not read the text.`],
   [R`Yellow`, false, R`Yellow only means “running”.`]],
   hint: R`What does Actions look at?`, sol: R`Exit codes. Watch out for <code>command | tee log</code> without <code>pipefail</code>: it hides the failure of the first program.` }]
]},
{ id: 'l4', lv: 2, title: 'Required checks and skipped checks', goal: 'Set up branch rules without locking yourself out.', b: [
 ['p', R`A red check does not prevent a merge by itself. Only a <b>branch rule</b> that <b>requires</b> the check does.`],
 ['p', R`To save time, some people let a workflow run only if code changed: <code>paths: ["src/**"]</code>. Now a pull request changes only the README, and the check is required. What happens?`],
 ['ex', 'Skipped is not the same as passed', R`Two ways of skipping, two results.`, [
   R`The <b>whole workflow</b> is skipped by a path filter. No result ever arrives. The check stays <b>“Pending”</b>, and the merge is <b>blocked</b>.`,
   R`A <b>job</b> is skipped by a condition (<code>if:</code>). It reports <b>“Success”</b>. The merge is allowed.`,
   R`So: start the required workflow always, and decide inside with <code>if:</code> whether the expensive job runs.`]],
 ['rule', 'Watch the other direction', R`A job that depends on a failed job (<code>needs:</code>) is skipped as well, and skipped may count as success. Add a last job with <code>if: always()</code> that checks the results of all others, and require this one.`],
 ['trap', R`Requiring a check by its name and later renaming the job. The rule waits forever for the old name.`],
 ['an', R`A signature field. An empty one is not a “yes”, even if there was nothing to sign.`],
 ['ck', { k: 'choice', q: R`A required workflow has a path filter for <code>src/**</code>. A PR changes only README.md. Status of the check?`, o: [
   [R`Pending; the merge is blocked`, true, R`The workflow never starts, so no result arrives.`],
   [R`Passed, because no code changed`, false, R`That would hold for a job skipped with <code>if:</code>.`],
   [R`Failed`, false, R`Nothing ran, so nothing failed.`]],
   hint: R`Who should send the result?`, sol: R`Nobody does. Move the condition into the job.` }]
]},
{ id: 'l5', lv: 3, title: 'What to test in an ML project', goal: 'Choose tests for code, data and model behaviour.', b: [
 ['p', R`Models do not have one correct answer for each input. You can still test a lot.`],
 ['p', R`<table class="t"><thead><tr><th>Level</th><th>Example</th><th>When</th></tr></thead><tbody><tr><td>Features</td><td>1,000 m becomes 1 km; missing stays missing</td><td>every PR, seconds</td></tr><tr><td>Training works</td><td>20 rows can be learned by heart; the loss falls</td><td>every PR, a minute</td></tr><tr><td>Save and load</td><td>Same predictions before and after</td><td>every PR</td></tr><tr><td>Same in service</td><td>API answer equals direct prediction</td><td>every PR</td></tr><tr><td>Data</td><td>Contract, volume, no overlap of train and test</td><td>each new data version</td></tr><tr><td>Quality</td><td>Gate with groups</td><td>each candidate</td></tr></tbody></table>`],
 ['rule', 'Behaviour tests', R`<b>Invariance</b>: a change that must not matter (another first name in the text) leaves the answer equal. <b>Direction</b>: a longer distance must not shorten the predicted time. <b>Minimum cases</b>: simple examples that must always be right.`],
 ['ex', 'A direction test finds a fault that the average hides', R`The new model has a smaller mean error, 2.8 in place of 3.1 minutes.`, [
   R`Test: the prediction for $d+1$ km must not be smaller than for $d$ km, for all $d$ from 0 to 30.`,
   R`It fails between 12 and 13 km: 29 and then 21 minutes.`,
   R`Cause: only three training rows lie above 12 km. The average did not notice them.`,
   R`Remedy: more data there, a model that can only rise, or a smaller allowed range.`]],
 ['trap', R`A test that demands “accuracy exactly 0.8734”. It breaks with every update, and people learn to ignore it. Use a limit with a reason, for example ≥ 0.85.`],
 ['an', R`You cannot check whether an essay is “correct”, but you can check whether it has an ending and no page is missing.`],
 ['ck', { k: 'choice', q: R`Replacing “Anna” by “Mehmet” in a loan application text changes the prediction. Which test found this?`, o: [
   [R`An invariance test`, true, R`The name must not matter.`],
   [R`A direction test`, false, R`Nothing here should rise or fall.`],
   [R`A save-and-load test`, false, R`This compares the same input before and after saving.`]],
   hint: R`What should stay the same?`, sol: R`Something irrelevant changed, so the answer must stay equal.` }]
]},
{ id: 'l6', lv: 3, title: 'The supply chain of your workflow', goal: 'Protect a workflow against foreign code and leaked secrets.', b: [
 ['p', R`A workflow downloads and runs code from strangers: actions, packages, images. It also has access to your secrets. That is an attractive target.`],
 ['rule', 'Pin to a commit', R`<code>uses: some/action@v3</code> is a tag, and tags can be moved. A full commit ID cannot: <pre class="code"><code>- uses: some/action@&lt;40-character commit ID&gt; # v3.2.1</code></pre> GitHub recommends this for actions you did not write. Let a bot propose updates, and check that the ID belongs to the original repository.`],
 ['p', R`<ul><li><b>Pull requests from forks</b> get no secrets by default. The event <code>pull_request_target</code> changes that and is dangerous if you then run the stranger’s code.</li><li><b>Text from outside in commands</b>: a PR title with quotation marks and a command inside a <code>run:</code> line that pastes the title directly is executed. Pass it as an environment variable instead.</li><li><b>Secrets in logs</b> are masked, but not if they were changed, for example encoded.</li></ul>`],
 ['ex', 'A stolen tag', R`An action used by thousands is taken over. The attacker moves the tag <code>v3</code> to a version that prints all secrets.`, [
   R`Everyone with <code>@v3</code> runs the new code at the next start, without any change of their own.`,
   R`Everyone with a pinned commit still runs the old, checked code.`,
   R`Those who also use short-lived credentials (lesson 9) lose little: what leaks expires soon.`]],
 ['trap', R`One token with all rights for every job. Give the test job nothing. Only the deployment job, in a protected environment with an approval, gets access to production.`],
 ['an', R`Letting a delivery service into the house: you check the identity card, not the colour of the van.`],
 ['ck', { k: 'choice', q: R`Which reference cannot be changed later by the owner of the action?`, o: [
   [R`A full commit ID`, true, R`It is a hash of the content.`],
   [R`<code>@v3</code>`, false, R`A tag can be moved.`],
   [R`<code>@main</code>`, false, R`A branch changes with every commit.`]],
   hint: R`Which name depends on the content?`, sol: R`The commit ID.` }]
]},
{ id: 'l7', lv: 2, title: 'Alive, but wrong: a release experiment', goal: 'Show why readiness alone must not switch traffic.', b: [
 ['p', R`A new version starts and answers 200. It predicts 5.002 minutes where 7 is right. A release that asks only “is the process alive?” lets it through.`],
 ['p', R`The Lab runs this experiment with three real local servers (<code>python3 lab.py release</code>): v1 is active, “v2-broken” has the factor 0.002, and v2 is correct.`],
 ['ex', 'What happens', R`Rule: switch only if the candidate is ready <b>and</b> predicts 7 for one kilometre.`, [
   R`v2-broken: ready ✓, prediction 5.002 ✗. v1 stays active.`,
   R`v2: ready ✓, prediction 7 ✓. v2 becomes active.`,
   R`Rollback: v1 is still running. Switching back takes a moment and needs no build.`,
   R`Now change the rule to “ready” only. v2-broken is ready, so it <b>becomes active</b>, and customers see 5.002 until the correct v2 follows. No light turns red at any time.`]],
 ['rule', 'Evidence for each step', R`<table class="t"><thead><tr><th>Step</th><th>Evidence needed</th></tr></thead><tbody><tr><td>Candidate built</td><td>Checks passed for this commit; digest noted</td></tr><tr><td>Running beside the old version</td><td>Ready, right version, known cases correct</td></tr><tr><td>Gets traffic</td><td>Error rate, response time and predictions are normal</td></tr><tr><td>Way back</td><td>Old version still able to take over</td></tr></tbody></table>`],
 ['trap', R`Stopping the old version before the new one was checked. If the new one fails, you have nothing.`],
 ['an', R`A relay race: the baton is let go only when the next runner holds it firmly.`],
 ['ck', { k: 'choice', q: R`The acceptance rule is only “<code>/ready</code> answers with the right version”. Which candidate gets through although it should not?`, o: [
   [R`The one with the wrong factor`, true, R`It starts perfectly and calculates wrongly.`],
   [R`The one whose model file is missing`, false, R`It would not become ready.`],
   [R`The one with the wrong version`, false, R`The version is part of the check.`]],
   hint: R`What does /ready not look at?`, sol: R`The predictions.` }]
]},
{ id: 'l8', lv: 2, title: 'Build once, move the same bytes', goal: 'Connect “tested” with “started” by a digest.', b: [
 ['p', R`Some teams build an image for testing and later build another one for production “from the same code”. In between, a package or the base image may have changed. The tested bytes are not the ones that go live.`],
 ['rule', 'One artifact through all stages', R`Build <b>once</b>, note the digest, test this image, and start exactly this digest in staging and production. Only the <b>settings</b> differ, and they come from outside: addresses, secrets, limits.`],
 ['p', R`On AWS each service has one job: <table class="t"><thead><tr><th>Piece</th><th>Job</th></tr></thead><tbody><tr><td>GitHub Actions</td><td>Runs checks and builds the candidate</td></tr><tr><td>Amazon ECR</td><td>Stores images; tags can be made immutable, but you have to switch that on</td></tr><tr><td>Amazon S3</td><td>Stores models and data, if they are not in the image</td></tr><tr><td>EC2, ECS or EKS</td><td>Runs the containers</td></tr><tr><td>Load balancer with health checks</td><td>Decides which copies get requests</td></tr></tbody></table>`],
 ['ex', 'Follow one release', R`Which value travels along?`, [
   R`Commit <code>8319bce</code> is tested. The build pushes an image. ECR answers with <code>sha256:3f9a…</code>.`,
   R`The integration test starts <code>…/delivery@sha256:3f9a…</code>, not a tag.`,
   R`The release record contains commit, image digest and the hash of the model.`,
   R`Production starts the same digest. <code>/ready</code> reports all three. Now you can prove: what was tested is what runs.`]],
 ['trap', R`Starting <code>:latest</code> on the server. A restart at night may bring a version that nobody released.`],
 ['an', R`A sealed parcel with one number, from the packing table to the front door.`],
 ['ck', { k: 'choice', q: R`Staging and production should behave differently in one point: the database address. How?`, o: [
   [R`Same image, address as a setting from outside`, true, R`The tested bytes stay the same.`],
   [R`Two images, each with its own address inside`, false, R`Then production runs an image that was never tested.`],
   [R`One image that guesses where it runs`, false, R`Guessing goes wrong at the worst moment.`]],
   hint: R`Which part may differ?`, sol: R`Only settings.` }]
]},
{ id: 'l9', lv: 3, title: 'Access to AWS without a stored key', goal: 'Explain the exchange of tokens with OIDC.', b: [
 ['p', R`An AWS key stored in GitHub works day and night, for months, for anyone who gets it. With <b>OIDC</b> there is no such key.`],
 ['ex', 'What happens in the background', R`The deployment job wants to push an image.`, [
   R`The job asks GitHub for an <b>identity token</b>: a signed note “I am a run of repository X, branch main”. For this it needs <code>permissions: id-token: write</code>.`,
   R`It shows the note to AWS. AWS checks the signature and compares the content with the <b>trust policy</b> of a role.`,
   R`If it fits, AWS returns credentials that expire, usually after an hour.`,
   R`What the job may do then is decided by the <b>permission policy</b> of the role: for example, push to this one ECR repository.`]],
 ['rule', 'Three separate questions', R`<code>id-token: write</code>: may the job <b>ask for a note</b>? It gives no access to AWS at all. <b>Trust policy</b>: who may take on the role? <b>Permission policy</b>: what may the role do?`],
 ['p', R`The trust policy checks two fields. <code>aud</code> must be <code>sts.amazonaws.com</code>. <code>sub</code> names repository and branch or environment: <pre class="code"><code>repo:ORG/REPO:ref:refs/heads/main
repo:ORG/REPO:environment:production</code></pre> Repositories created after 15 July 2026 use a form with fixed numbers by default, such as <code>repo:ORG@123456/REPO@456789:ref:…</code>. It protects you if a name is given up and taken by somebody else. Look at which form your repository sends.`],
 ['trap', R`Making it “work” with <code>repo:*</code>. Then every GitHub repository in the world may use your role. With <code>repo:ORG/REPO:*</code> any branch, also an unchecked one, can deploy to production.`],
 ['an', R`A visitor shows an ID card at the gate and gets a badge that expires in the evening. Nobody owns a key to the building.`],
 ['ck', { k: 'choice', q: R`The job has <code>id-token: write</code>, but AWS answers “not authorized to assume role”. Where do you look?`, o: [
   [R`In the trust policy: do aud and sub match exactly?`, true, R`The note is there, but the gate does not accept it.`],
   [R`In the permission policy for S3`, false, R`That is only used after the role has been taken on.`],
   [R`In the Dockerfile`, false, R`It has nothing to do with the login.`]],
   hint: R`Which of the three questions was answered with no?`, sol: R`“Who may take on the role?” Compare the sub claim with the condition, character by character.` }]
]},
{ id: 'l10', lv: 3, title: 'Four ways to switch', goal: 'Choose a release strategy from risk, cost and speed.', b: [
 ['p', R`<table class="t"><thead><tr><th>Strategy</th><th>How</th><th>Extra capacity</th><th>Way back</th></tr></thead><tbody><tr><td>Replace</td><td>Stop old, start new</td><td>none</td><td>slow, with an outage</td></tr><tr><td>Rolling</td><td>One copy after another</td><td>a little</td><td>roll back step by step</td></tr><tr><td>Blue/green</td><td>Complete second set, switch at once</td><td>double</td><td>switch back in seconds</td></tr><tr><td>Canary</td><td>1%, 10%, 50%, 100% of requests</td><td>a little</td><td>small damage, quick</td></tr></tbody></table>`],
 ['ex', 'What does a fault cost?', R`100 requests per second. The new version gives 20% wrong answers. You need 10 minutes to notice.`, [
   R`All at once: $100\times600\times0.2 = 12{,}000$ wrong answers.`,
   R`Canary with 1%: $1\times600\times0.2 = 120$.`,
   R`But can you <b>see</b> it at 1%? You have 600 requests in 10 minutes. 20% errors are obvious. A rise from 1.0% to 1.2% is invisible in 600 requests.`,
   R`So a canary protects against large faults. Small differences need an A/B test.`]],
 ['rule', 'Automatic stop', R`Compare the canary with an equal share of the <b>old</b> version at the same time, not with yesterday. If the error rate or response time is clearly worse, go back without asking. On ECS a “deployment circuit breaker” can do this for failed starts, if you enable it <b>with</b> rollback. A plain restart on EC2 has nothing like it.`],
 ['trap', R`Users who jump between old and new with every click. Assign them by a hash of the user ID, so that everyone stays on one side.`],
 ['an', R`Tasting a new soup with one spoon, not from the pot for 200 guests.`],
 ['ck', { k: 'num', q: R`200 requests per second, 5% canary, fault rate 10%, noticed after 5 minutes. How many wrong answers?`, a: 300, l: 'answers',
   hint: R`Requests per second to the canary: 10.`, sol: R`$10\times300\times0.1 = 300$.`, miss: [[6000, R`That is without a canary.`], [3000, R`That is the number of canary requests. Only 10% of them are wrong.`]] }]
]},
{ id: 'l11', lv: 4, title: 'When going back is not enough', goal: 'Plan changes so that old and new can run side by side.', b: [
 ['p', R`During a rolling release two versions run at the same time. After a rollback the old version sees data written by the new one. Both must work.`],
 ['rule', 'Expand, move, shrink', R`Never change an interface in one step. (1) <b>Expand</b>: add the new field, keep the old one. (2) <b>Move</b>: all writers and readers change over. (3) <b>Shrink</b>: remove the old one, only when nobody reads it any more. Each step can be taken back on its own.`],
 ['ex', 'Rename distance to distance_km', R`Clients send <code>distance</code>, the new model wants <code>distance_km</code>.`, [
   R`One step: the moment you release, all old clients get 422. If you go back, all updated clients get 422.`,
   R`Expand: the API accepts exactly one of the two names and counts who still sends the old one.`,
   R`Move: clients change over, each at its own time. The counter falls to 0.`,
   R`Shrink: remove the old name weeks later.`]],
 ['p', R`The same applies to features. Deploy the code that <b>computes</b> a new feature first, watch it, fill the past, train, and only then release the model that <b>uses</b> it. And the database: a removed column cannot be rolled back.`],
 ['trap', R`Checking the rollback for the first time in an emergency. Practise it: release, go back, release again, on a quiet day.`],
 ['an', R`Moving a bridge: first build the new one beside it, then lead the traffic over, then tear down the old one.`],
 ['ck', { k: 'choice', q: R`You want to rename a required field. What is the first release?`, o: [
   [R`A version that accepts both names`, true, R`Nobody has to change at the same moment.`],
   [R`A version that accepts only the new name`, false, R`All old clients break at once.`],
   [R`Remove the old column from the database`, false, R`That is the very last step.`]],
   hint: R`Expand first.`, sol: R`Expand, move, shrink.` }]
]},
{ id: 'l12', lv: 4, title: 'Retraining as a release', goal: 'Design a trigger and gate for automatic training.', b: [
 ['p', R`Code is not the only thing that changes. New data can start the pipeline, too. This is sometimes called <b>continuous training</b>.`],
 ['p', R`<table class="t"><thead><tr><th>Trigger</th><th>Good</th><th>Bad</th></tr></thead><tbody><tr><td>Calendar, for example weekly</td><td>Simple, predictable</td><td>Often unnecessary, sometimes too late</td></tr><tr><td>Enough new labels</td><td>Training only if there is something to learn</td><td>Needs a label counter</td></tr><tr><td>Measured quality falls</td><td>Reacts to the real problem</td><td>Labels arrive late</td></tr><tr><td>Inputs drift</td><td>Early</td><td>False alarms; drift may be harmless</td></tr></tbody></table>`],
 ['rule', 'The same gate for machines and people', R`Automatic training produces a <b>candidate</b>. It passes through data checks, the comparison with the current version on fresh data, group limits and a canary. If one fails, the old model stays, and somebody gets a message.`],
 ['ex', 'What a week-long fault does', R`A partner sends metres in place of kilometres for a week. Training runs nightly without data checks.`, [
   R`Night 1: 3% of rows are wrong. The model bends a little. The test set has the same fault, so the score looks normal.`,
   R`Night 7: 20% wrong. All versions of this week are spoiled.`,
   R`Rolling back to “yesterday” does not help. You need the last version from <b>before</b> the fault: the lineage says which.`,
   R`A range check on the first night (99.9% of journeys below 40 km) would have stopped everything.`]],
 ['trap', R`Evaluating new models only on the newest data. The model may forget the winter during the summer. Keep a fixed set of older, important cases as well.`],
 ['an', R`An autopilot needs more instruments than a pilot, not fewer.`],
 ['ck', { k: 'choice', q: R`Labels arrive 30 days late. Which trigger can react within a day, and what is its weakness?`, o: [
   [R`Drift of the inputs; it can fire without the quality having dropped`, true, R`So let it start an investigation or a candidate, not a release.`],
   [R`Falling accuracy; it is too sensitive`, false, R`Accuracy is known only after 30 days.`],
   [R`Number of new labels; it is too precise`, false, R`New labels are also 30 days old.`]],
   hint: R`What do you know today?`, sol: R`Only inputs and predictions.` }]
]}
  ],
  practice: [
   [1, R`What does CI do that you could also do by hand, and why is it still better?`, R`Never forgets, clean room.`, R`It runs the same commands. But it runs them for every change, on a clean computer, visible for all, and it can block a merge.`],
   [1, R`Which test would notice if somebody deletes the check for negative distances?`, R`Three tests exist.`, R`<code>test_negative</code>: <code>predict(-1)</code> would return 3 in place of an error.`],
   [1, R`Translate: “build once, deploy many”.`, R`Which bytes?`, R`The image is made one time, identified by its digest, and exactly this image goes through test, staging and production. Only settings differ.`],
   [2, R`Write a test for “saving and loading does not change predictions” in five lines.`, R`Predict, save, load, predict, compare.`, R`<pre class="code"><code>def test_round_trip(tmp_path):
    before = model.predict(rows)
    joblib.dump(model, tmp_path / "m.joblib")
    again = joblib.load(tmp_path / "m.joblib")
    assert (before == again.predict(rows)).all()</code></pre>`],
   [2, R`A workflow deploys on every push to <code>main</code>. Two merges follow within one minute. What can go wrong and what do you add?`, R`Order.`, R`Both deployments run at once, and the older one may finish last, so the old version stays live. Add a <code>concurrency</code> group for the environment, without cancelling a running deployment, and let the step check that its commit is still the newest one.`],
   [2, R`Your pull request from a fork fails with “AWS credentials not found”. Is this a fault?`, R`What do forks receive?`, R`No, it is protection: runs from forks get no secrets and no write token. Tests for forks must work without cloud access. The part with AWS runs after the merge.`],
   [3, R`A canary gets 2% of 50 requests per second. The normal error rate is 0.5%. After how many minutes do you expect 10 errors from the canary if it is as good as the old version, and if it is ten times worse?`, R`One request per second.`, R`1 per second means 60 per minute. At 0.5%: 0.3 errors per minute, so 33 minutes. At 5%: 3 per minute, so about 3.3 minutes. Large faults show quickly; to confirm “equally good” takes much longer.`],
   [3, R`List everything that must be equal between the tested and the started version of an ML service, and how you prove it.`, R`More than the image.`, R`Image digest, model hash, threshold, feature code (in the image), settings that affect predictions, version of the feature data. Proof: <code>/ready</code> or a start log reports these values; a script compares them with the release record; a few known requests give the recorded answers.`],
   [4, R`Design a pipeline that goes from merge to 100% traffic without a person, for a model whose mistakes cost money but do not endanger anyone. Name each gate and each automatic way back.`, R`Checks, shadow, canary, stop rules.`, R`Merge → unit, contract and behaviour tests → build, digest, scan → integration test with the digest → evaluation gate against the <b>current</b> version (interval, groups) → shadow for 24 h: errors, time, share of different answers below a limit → canary 1%, 10%, 50%, each with a minimum number of requests <b>and</b> minimum time, compared with a control group of the old version → 100%, old version stays ready for 7 days. Stop rules: error rate or 95% response time worse than the control by a fixed margin, unknown input values above a limit → automatic switch back and message. After label arrival: compare the measured quality with the forecast; below the limit → back. Every step writes to the release record.`],
   [4, R`The sub claim is <code>repo:acme/router:ref:refs/heads/main</code>. For each condition in the trust policy decide who can take on the role: (a) <code>repo:acme/router:ref:refs/heads/main</code>, (b) <code>repo:acme/*</code>, (c) <code>repo:acme*</code>.`, R`Where does the star end?`, R`(a) Only runs on main of this repository. (b) Every branch, tag and pull request of every repository of <code>acme</code>, including a test repository of a trainee. (c) Also foreign organisations whose name begins with “acme”, such as <code>acme-evil/x</code>, which anybody can create. The missing slash opens the door to strangers. Best: (a), or an environment with approval.`]
  ]
});
}
