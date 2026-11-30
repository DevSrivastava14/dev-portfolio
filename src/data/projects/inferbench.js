const inferbench = {
  slug: 'inferbench',
  name: 'InferBench',
  kicker: 'Inference measurement',
  summary:
    'A local benchmarking tool that records what the client waited for, stores the rows, and refuses to treat a dashboard number as a new measurement.',
  highlight: 'Client-observed latency stays separate from Ollama’s server timings. Published runs use three measured calls.',
  technologies: ['Ollama', 'FastAPI', 'SQLite', 'React'],
  repository: 'https://github.com/DevSrivastava14/INFERBENCH',
  overview:
    'InferBench runs streaming jobs against a local Ollama server, stores client-observed timings and CPU/RAM samples, and lets a later session compare two stored experiments. The dashboard renders saved payloads. It does not recompute TTFT, throughput, or percentiles, and it does not declare a winning model.',
  problem: [
    'A model server’s own prompt_eval_duration and eval_duration are not the wait the client observed.',
    'A single latency number hides the prompt length, the output cap, the concurrency, and the machine.',
    'Recomputing metrics in the UI makes it possible for the screen and the stored run to disagree.',
  ],
  goals: [
    'Define TTFT, TPOT, end-to-end latency, throughput, percentiles, and error rate in one module.',
    'Keep warm-up calls out of every aggregate.',
    'Store the workload, the model, and the hardware snapshot with the rows.',
    'Compare stored aggregates without calling the model again.',
  ],
  diagramLabel: 'InferBench path from the dashboard to host Ollama and the SQLite files',
  stages: [
    { title: 'React dashboard', detail: 'Overview, a new job, history, one result, a comparison, and a routing form. It talks only to /api.' },
    { title: 'Proxy', detail: 'Vite proxies /api to 127.0.0.1:8000 in development. Nginx does that inside Compose.' },
    { title: 'FastAPI', detail: 'POST /api/jobs stores PENDING and returns. It does not wait for the model. Live job state is in memory.' },
    { title: 'BenchmarkRunner', detail: 'Streams warm-up calls one at a time, then measured calls under a concurrency cap. The first non-empty chunk is stamped on the runner clock.' },
    { title: 'OllamaAdapter', detail: 'The only adapter. llama.cpp is not built. The timeout is 120 seconds. think true is rejected.' },
    { title: 'Metrics and samples', detail: 'app/metrics/ summarizes stored rows. app/monitoring/ records CPU, RAM, and hardware identity. A sample is not a latency.' },
    { title: 'SQLite', detail: 'New jobs go to dashboard.sqlite. Four experiment files are opened read-only: workload, model, serving, and routing.' },
  ],
  stack: [
    { name: 'Ollama', why: 'The question being measured is local inference on this machine. The compose file does not start Ollama and does not pull a model.' },
    { name: 'SQLite', why: 'A run has to be reread later. A file is enough, and the dashboard is forbidden from recalculating the aggregates.' },
    { name: 'psutil', why: 'CPU percent and RAM are sampled while the run is in flight. There is no GPU metric. The recorded machine has no dedicated NVIDIA GPU.' },
    { name: 'React', why: 'The UI is a viewer for stored payloads, with a chart of the end_to_end_ms values it was given.' },
  ],
  decisions: [
    'TTFT is the first non-empty content minus the client start. Ollama’s server durations stay in their own nanosecond fields.',
    'TPOT is decode duration divided by eval_count minus 1, and it is unset when the output count is below 2.',
    'Nearest-rank P95 and P99 on three values both land on the largest observation. The repository says that directly.',
    'Qwen versus Gemma is stored as a cross-model comparison. The models differ in architecture, parameter count, and quantization. It is not a quantization result.',
    'Routing chooses among catalog rows the caller already filled. It does not open the database and does not call the model. The stored routing run recorded a fallback count of 0.',
  ],
  workflow: [
    'Submit a job. The API records the Ollama version and a hardware snapshot, then the runner checks the model.',
    'Two warm-up calls are stored and excluded. The published experiments then take three measured streaming calls.',
    'For qwen3.5:2b the API sends think false. For gemma3:1b it omits think.',
    'summarize writes the aggregates and the job becomes COMPLETED. One failed call can still leave the job COMPLETED. A missing model fails the job before generate_stream.',
    'History and Results read SQLite. After the API process stops, the in-memory live job can no longer be polled.',
  ],
  testing:
    'A local session on 2026-11-24 recorded pytest at 172 passed, frontend tests at 20 passed, a production frontend build, and a valid docker compose config. Pytest does not contact Ollama. Frontend tests use mocked responses. Those checks are not latency measurements.',
  results: [
    {
      label: 'Machine',
      value: 'CPU only',
      note: 'The environment note records an Intel Core i5-13420H and about 15.7 GB of RAM, with Intel UHD graphics and no dedicated NVIDIA GPU. Development is on Windows.',
    },
    {
      label: 'Models in the stored series',
      value: 'gemma3:1b and qwen3.5:2b',
      note: 'Planning-time metadata, confirmed against a later Ollama metadata check: gemma3:1b around Q4_K_M, qwen3.5:2b around Q8_0. Metadata is not a speed.',
    },
    {
      label: 'gemma3:1b, short prompt, short output',
      value: 'P50 1866 ms',
      note: 'Three successful measured calls, Ollama 0.40.17, concurrency 1, error rate 0. Nearest-rank P50 and median were 1865.8868 ms. Generation throughput was about 38.2 tokens per second. P95 and P99 were both 2010.3051 ms, which is the largest of the three observations.',
    },
    {
      label: 'Same model, longer prompt, short output',
      value: 'P50 1903 ms',
      note: 'Three successes, prompt_eval_count 257, eval_count 32, error rate 0. P50 was 1902.968 ms. Generation throughput was about 37.5 tokens per second. The findings file does not call either profile an improvement.',
    },
  ],
  limitations: [
    'Three measured calls do not support a variance estimate or a stable tail. Procedure step 9, repeating a run, was not performed.',
    'num_predict is a cap, not proof of how many tokens were emitted.',
    'Concurrency 8, num_ctx, thinking on versus off, and a same-model quantization comparison were not run.',
    'Live job state disappears when the API process stops.',
    'The API has no authentication. The local default bind is 127.0.0.1. The container listens more widely inside Compose and publishes port 8000.',
    'llama.cpp, CSV export, and JSON export are not implemented.',
  ],
  future: [
    'Repeated trials if a tail or a variance claim is going to be made.',
    'A same-model quantization pair, if that comparison is the question. The current Qwen-versus-Gemma series cannot answer it.',
  ],
  screenshots: [
    {
      src: '/evidence/inferbench/image_overview.png',
      alt: 'InferBench overview showing the engine, models, and hardware fields.',
      caption: 'Overview after a load. The crop shows the engine, the model list, and the hardware fields. Numbers in the picture belong to that session’s payload.',
    },
    {
      src: '/evidence/inferbench/Benchmark.png',
      alt: 'Idle InferBench benchmark form with model and warm-up fields.',
      caption: 'The benchmark form before a job starts. This frame does not show a finished status.',
    },
    {
      src: '/evidence/inferbench/History.png',
      alt: 'History table of stored experiments, cropped at the left-hand columns.',
      caption: 'Stored experiments. The table is wider than the frame, so later columns sit behind horizontal scroll.',
    },
    {
      src: '/evidence/inferbench/Results.png',
      alt: 'Results page with stored metric captions and a chart of three samples.',
      caption: 'One stored experiment. The chart plots the measured end-to-end samples the page was given. The UI does not calculate them.',
    },
    {
      src: '/evidence/inferbench/Comparisons.png',
      alt: 'Empty comparisons form explaining that a delta is candidate minus baseline.',
      caption: 'The comparison form before two experiments are chosen. A delta is candidate minus baseline. The page does not rank them.',
    },
    {
      src: '/evidence/inferbench/Routing.png',
      alt: 'Routing form with the static policy selected and empty catalog fields.',
      caption: 'Routing with the static policy selected. The stored experiment’s fallback count was 0. This picture does not show a decision.',
    },
  ],
  screenshotNote: '',
}

export default inferbench
