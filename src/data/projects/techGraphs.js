const techGraphs = {
  papermind: {
    columns: [
      { id: 'entry', title: 'Entry', nodeIds: ['fastapi', 'pymupdf'] },
      { id: 'graph', title: 'Orchestration', nodeIds: ['langgraph'] },
      { id: 'signals', title: 'Signals', nodeIds: ['minilm', 'bm25', 'clip'] },
      { id: 'indexes', title: 'Indexes', nodeIds: ['faiss-text', 'faiss-image'] },
      { id: 'rank', title: 'Rank', nodeIds: ['rrf', 'cross-encoder'] },
      { id: 'answer', title: 'Answer', nodeIds: ['groq'] },
    ],
    nodes: {
      fastapi: {
        label: 'FastAPI',
        detail: 'Validates the PDF, assigns X-Request-ID, and serves document routes, /query, and /query/stream.',
      },
      pymupdf: {
        label: 'PyMuPDF',
        detail: 'Splits one PDF into TEXT, CAPTION, IMAGE, TABLE, and EQUATION elements, and keeps the link from a caption to its image.',
      },
      langgraph: {
        label: 'LangGraph',
        detail: 'Runs a fixed four-node graph: ingest, build indexes, retrieve, then generate. It is not an open-ended agent loop.',
      },
      minilm: {
        label: 'MiniLM',
        detail: 'all-MiniLM-L6-v2 embeds text at 384 dimensions. Those vectors are not concatenated with the image vectors.',
      },
      bm25: {
        label: 'BM25',
        detail: 'Okapi BM25 searches text-like elements only, so exact tokens are not left to dense search. Raw images are not indexed here.',
      },
      clip: {
        label: 'CLIP',
        detail: 'ViT-B-32 embeds images at 512 dimensions and later reranks image candidates by cosine similarity. It does not score the text index.',
      },
      'faiss-text': {
        label: 'FAISS text',
        detail: 'An in-memory IndexFlatIP over the text vectors. Exact inner product is used for one paper, not a separate vector database.',
      },
      'faiss-image': {
        label: 'FAISS images',
        detail: 'A second IndexFlatIP for image vectors. It stays separate from the text index. A retrieved caption can pull in its linked image.',
      },
      rrf: {
        label: 'RRF',
        detail: 'Reciprocal rank fusion with k=60 merges the text FAISS ranks and the BM25 ranks without calibrating the two scores.',
      },
      'cross-encoder': {
        label: 'Cross-encoder',
        detail: 'ms-marco-MiniLM-L-6-v2 reranks text candidates. The recorded blend is 0.80 model score and 0.20 RRF, and the repository calls that a heuristic.',
      },
      groq: {
        label: 'Groq',
        detail: 'The generate node uses the default model qwen/qwen3.8-27b and must cite the retrieved evidence. It does not merge the text and image embedding spaces.',
      },
    },
    edges: [
      { from: 'fastapi', to: 'langgraph' },
      { from: 'pymupdf', to: 'langgraph' },
      { from: 'langgraph', to: 'minilm' },
      { from: 'langgraph', to: 'bm25' },
      { from: 'langgraph', to: 'clip' },
      { from: 'minilm', to: 'faiss-text' },
      { from: 'clip', to: 'faiss-image' },
      { from: 'faiss-text', to: 'rrf' },
      { from: 'bm25', to: 'rrf' },
      { from: 'rrf', to: 'cross-encoder' },
      { from: 'cross-encoder', to: 'groq' },
      { from: 'clip', to: 'groq' },
    ],
  },
  computegrid: {
    columns: [
      { id: 'runtime', title: 'Local runtime', nodeIds: ['compose'] },
      { id: 'api', title: 'API', nodeIds: ['fastapi'] },
      { id: 'state', title: 'State', nodeIds: ['postgres', 'redis'] },
      { id: 'work', title: 'Execution', nodeIds: ['worker', 'numpy'] },
    ],
    nodes: {
      compose: {
        label: 'Docker Compose',
        detail: 'One compose file starts Postgres, Redis, the API, and the worker. The API and worker share an image. This is the local stack, not a measured cluster.',
      },
      fastapi: {
        label: 'FastAPI',
        detail: 'Inserts the job as queued, pushes its id, and reads status from PostgreSQL. It also exposes health checks for Postgres and Redis.',
      },
      postgres: {
        label: 'PostgreSQL',
        detail: 'Source of truth for status, input, result, error, and timestamps, through SQLAlchemy 2 and Psycopg 3. The claim is a conditional update. Schema startup is create_all(), not Alembic.',
      },
      redis: {
        label: 'Redis',
        detail: 'A FIFO list named computegrid:jobs. It carries job ids only. Success, failure, and the payload stay in PostgreSQL.',
      },
      worker: {
        label: 'Worker',
        detail: 'Pops an id, then claims the row with UPDATE … WHERE status = queued. A retry stops at 3. A row running longer than 10 minutes can be returned to queued.',
      },
      numpy: {
        label: 'NumPy',
        detail: 'Runs matrix_stats, matrix_multiply, or data_stats. The worker writes that result to PostgreSQL. No throughput number was recorded.',
      },
    },
    edges: [
      { from: 'compose', to: 'fastapi', kind: 'support' },
      { from: 'compose', to: 'postgres', kind: 'support' },
      { from: 'compose', to: 'redis', kind: 'support' },
      { from: 'compose', to: 'worker', kind: 'support' },
      { from: 'fastapi', to: 'postgres' },
      { from: 'fastapi', to: 'redis' },
      { from: 'redis', to: 'worker' },
      { from: 'worker', to: 'postgres' },
      { from: 'worker', to: 'numpy' },
    ],
  },
  agenteval: {
    columns: [
      { id: 'agent', title: 'Agent', nodeIds: ['langgraph', 'groq', 'eligibility'] },
      { id: 'score', title: 'Scoring', nodeIds: ['deepeval', 'nvidia', 'tool-correctness'] },
      { id: 'record', title: 'Record', nodeIds: ['run-file'] },
      { id: 'read', title: 'Read only', nodeIds: ['fastapi', 'react'] },
    ],
    nodes: {
      langgraph: {
        label: 'LangGraph',
        detail: 'The refund agent is a create_agent tool loop with an in-memory checkpointer. Tools cover purchase history, the date, a calculator, and the ticket.',
      },
      groq: {
        label: 'Groq',
        detail: 'The agent model is openai/gpt-oss-120b, with temperature configured as 0. Groq is not the evaluation judge.',
      },
      eligibility: {
        label: 'Eligibility',
        detail: 'issue_refund_ticket recomputes the 30-day window and the catalog total. That check is separate from the judge. The offline tool-policy checker is not on the live runner path.',
      },
      deepeval: {
        label: 'DeepEval',
        detail: 'One evaluate() call scores seven metrics and supplies the trace callback. DeepEval does not write the run file.',
      },
      nvidia: {
        label: 'NVIDIA Nemotron',
        detail: 'Six metrics normally ask nvidia/nemotron-3-ultra-550b-a55b through the OpenAI-compatible API. A judge score is not ground truth. An empty response is stored as an error, not as zero.',
      },
      'tool-correctness': {
        label: 'Tool Correctness',
        detail: 'Compares tools and arguments inside DeepEval and does not call the judge. Its threshold is 0.9. A pass does not prove the refund decision.',
      },
      'run-file': {
        label: 'Run JSON',
        detail: 'The runner writes a validated agenteval-run-v1 document. Status completed means the cases finished, not that the agent passed. The directory is gitignored.',
      },
      fastapi: {
        label: 'FastAPI',
        detail: 'The Observatory API allows GET only, so the dashboard cannot start a paid evaluation.',
      },
      react: {
        label: 'React',
        detail: 'Reads stored runs, metrics, traces, failures, and differences. Compare uses saved verdicts and does not rescore them.',
      },
    },
    edges: [
      { from: 'langgraph', to: 'groq' },
      { from: 'langgraph', to: 'eligibility' },
      { from: 'langgraph', to: 'deepeval' },
      { from: 'deepeval', to: 'nvidia' },
      { from: 'deepeval', to: 'tool-correctness' },
      { from: 'deepeval', to: 'run-file' },
      { from: 'run-file', to: 'fastapi' },
      { from: 'fastapi', to: 'react' },
    ],
  },
  inferbench: {
    columns: [
      { id: 'view', title: 'Dashboard', nodeIds: ['react'] },
      { id: 'serve', title: 'API', nodeIds: ['proxy', 'fastapi'] },
      { id: 'run', title: 'Measurement', nodeIds: ['runner', 'ollama', 'psutil'] },
      { id: 'store', title: 'Record', nodeIds: ['sqlite'] },
    ],
    nodes: {
      react: {
        label: 'React',
        detail: 'Overview, jobs, history, one result, comparison, and routing. It renders stored payloads and does not recompute TTFT, throughput, or percentiles.',
      },
      proxy: {
        label: 'Proxy',
        detail: 'The dashboard talks only to /api. Vite proxies that path in development. Nginx does it inside Compose.',
      },
      fastapi: {
        label: 'FastAPI',
        detail: 'POST /api/jobs stores PENDING and returns without waiting for the model. Live job state is in memory and disappears when the process stops.',
      },
      runner: {
        label: 'Benchmark runner',
        detail: 'Streams warm-up calls one at a time, then measured calls. Warm-up is excluded from the aggregates. The published experiments use three measured calls.',
      },
      ollama: {
        label: 'Ollama',
        detail: 'The only adapter. llama.cpp is not built. The timeout is 120 seconds, and think true is rejected. Compose does not start Ollama. The recorded machine is CPU-only, with no dedicated NVIDIA GPU.',
      },
      psutil: {
        label: 'psutil',
        detail: 'Samples CPU percent and RAM while a run is in flight, and records hardware identity. A sample is not a latency, and there is no GPU metric.',
      },
      sqlite: {
        label: 'SQLite',
        detail: 'New jobs go to dashboard.sqlite. Four experiment files are opened read-only. The dashboard is not allowed to recalculate the stored aggregates.',
      },
    },
    edges: [
      { from: 'react', to: 'proxy' },
      { from: 'proxy', to: 'fastapi' },
      { from: 'fastapi', to: 'runner' },
      { from: 'runner', to: 'ollama' },
      { from: 'runner', to: 'psutil' },
      { from: 'runner', to: 'sqlite' },
      { from: 'sqlite', to: 'react', kind: 'support' },
    ],
  },
}

export default techGraphs
