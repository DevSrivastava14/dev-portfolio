const computegrid = {
  slug: 'computegrid',
  name: 'ComputeGrid',
  kicker: 'Distributed jobs',
  summary:
    'A job system that accepts numerical work over HTTP, queues the job id in Redis, and lets an independent worker claim and run it.',
  highlight: 'PostgreSQL is the source of truth. A conditional update makes sure only one worker claims a queued job.',
  technologies: ['FastAPI', 'Redis', 'PostgreSQL', 'NumPy'],
  repository: 'https://github.com/DevSrivastava14/COMPUTEGRID',
  overview:
    'ComputeGrid separates the API from the worker. The API writes the job to PostgreSQL and pushes its id onto a Redis list. A worker process pops that id, claims the row, runs a NumPy workload, and writes the result back. The repository does not report a throughput number, and this page does not treat the design as a measured scale limit.',
  problem: [
    'A request that runs the computation inside the API process ties up the HTTP worker and loses the job if that process dies.',
    'Two workers polling the same queue can execute one job twice unless the claim is atomic.',
    'A worker can crash after the claim and leave a job marked running.',
  ],
  goals: [
    'Keep job state in PostgreSQL, not in the API process.',
    'Use Redis only as the queue of pending ids.',
    'Claim a job with a conditional update so concurrent workers do not double-execute it.',
    'Bound retries, and provide a way to re-queue a job stuck in running.',
  ],
  diagramLabel: 'ComputeGrid path implemented by the API, Redis queue, worker, and PostgreSQL model',
  stages: [
    { title: 'Client', detail: 'POST /jobs, or the static page served with the API. GET /jobs/{id} reads status from PostgreSQL.' },
    { title: 'FastAPI', detail: 'Inserts the job as queued, then RPUSH the id to the Redis list computegrid:jobs.' },
    { title: 'PostgreSQL 16', detail: 'Authoritative status, input, result, error, and timestamps. SQLAlchemy 2 and Psycopg 3.' },
    { title: 'Redis 7', detail: 'A FIFO list of job ids. It is not the record of whether the job succeeded.' },
    { title: 'Worker', detail: 'LPOP about every 2 seconds. Claims with UPDATE … WHERE status = queued. Runs NumPy. Writes the outcome back.' },
    { title: 'Failure path', detail: 'A failed attempt increments retry_count and re-queues, up to MAX_RETRIES = 3. After that the status is failed. A row running for more than 10 minutes can be recovered to queued.' },
  ],
  stack: [
    { name: 'FastAPI', why: 'The HTTP boundary is small: submit a job, read a job, and check Postgres and Redis health.' },
    { name: 'PostgreSQL', why: 'Status transitions and the conditional claim need a transactional row, not a cache entry.' },
    { name: 'Redis', why: 'A list is enough to hand job ids to workers. The payload stays in Postgres.' },
    { name: 'NumPy', why: 'The current workloads are matrix statistics, matrix multiplication, and one-dimensional descriptive statistics.' },
    { name: 'Docker Compose', why: 'One compose file starts Postgres, Redis, the API, and the worker. The API and worker share an image. The worker overrides the command with python -m app.worker.' },
  ],
  decisions: [
    'The worker claim is a conditional SQL update. If two workers race, only the update with rowcount 1 proceeds.',
    'Retries are capped at 3. The job is not re-queued after it is marked failed.',
    'Stale recovery is explicit. A job running for more than 10 minutes without completed_at can be reset to queued and pushed again.',
    'Tests mock Redis and expect a real PostgreSQL instance. They do not stand in for a load test.',
    'Schema creation still uses create_all() at startup. The repository lists Alembic as future work.',
  ],
  workflow: [
    'The client submits job_type and input_data. Implemented types are matrix_stats, matrix_multiply, and data_stats. Size defaults are 100, 100, and 1000.',
    'The API stores the row and enqueues the id.',
    'The worker pops an id, claims it, and dispatches through the table in app/compute.py.',
    'Success writes the result and status completed. Failure increments the retry count or marks the job failed.',
    'The client polls GET /jobs/{id}. It never reads the result from Redis.',
  ],
  testing:
    'The README records 117 tests in tests/test_api.py, test_compute.py, test_worker.py, and test_queue_recovery.py. A count of test functions in those files is 115, so the published total may include parametrized cases. GitHub Actions runs the suite on pushes and pull requests to main. Redis is mocked. PostgreSQL is required.',
  results: [
    {
      label: 'Test suite',
      value: '117 tests recorded',
      note: 'The repository README states this count across the four files above. This page did not re-run the suite against a live database.',
    },
    {
      label: 'Measured throughput',
      value: 'Not recorded',
      note: 'No jobs-per-second or concurrency benchmark was found in the README. The design allows more than one worker. That is not a measured scale claim.',
    },
  ],
  limitations: [
    'There is a window between the database commit and the Redis enqueue. The repository names a transactional outbox as future work.',
    'Startup schema management is create_all(), not versioned migrations.',
    'Recovery of a stale job is implemented, and it is not described as an automatic background loop in the README architecture summary.',
    'The image is shared by the API and the worker. A previously noted image size was not in the current README, so it is not repeated here.',
    'Observability beyond health checks is listed as future work. There is no distributed trace in the inspected design.',
  ],
  future: [
    'Alembic migrations.',
    'A transactional outbox so a committed job cannot be missing from Redis.',
    'Structured logs, metrics, and a clearer production deployment than the local compose stack.',
  ],
  screenshots: [
    {
      src: '/evidence/computegrid/ui.png',
      alt: 'ComputeGrid submit page with Matrix Statistics selected and no latest job.',
      caption: 'The submit page before a job. Matrix Statistics is selected, and the status panel says nothing has been submitted.',
    },
    {
      src: '/evidence/computegrid/ui2.png',
      alt: 'ComputeGrid parameter form for matrix_multiply at size 100.',
      caption: 'matrix_multiply set to N=100. The panel lists the expected JSON fields and the path from POST /jobs through PostgreSQL, Redis, the worker, and NumPy.',
    },
    {
      src: '/evidence/computegrid/results.png',
      alt: 'ComputeGrid status panel for a completed matrix_multiply job of size 100.',
      caption: 'A completed matrix_multiply job, id 45, size 100. The max, min, standard deviation, and mean are that job’s stored result.',
    },
  ],
  screenshotNote: '',
}

export default computegrid
