const papermind = {
  slug: 'papermind',
  name: 'PaperMind',
  kicker: 'Multimodal retrieval',
  summary:
    'A multimodal RAG system that keeps text, captions, figures, tables, and equations as separate evidence, then answers from that evidence with citations.',
  highlight: 'Hybrid FAISS and BM25 retrieval, fused with RRF and reranked on separate text and image paths.',
  technologies: ['Python', 'FAISS', 'BM25', 'Groq'],
  repository: 'https://github.com/DevSrivastava14/PAPERMIND',
  overview:
    'PaperMind answers questions about one scientific PDF at a time. PyMuPDF splits the paper into typed elements. Text-like elements and images are embedded in different spaces, retrieved separately, fused, and passed to a Groq-hosted model that must cite the retrieved evidence.',
  problem: [
    'A text-only chunker drops diagrams, or separates a figure from the caption that explains it.',
    'Dense search can miss exact scientific tokens, while keyword search misses paraphrased questions.',
    'A text cross-encoder cannot score an image, so diagrams get pushed out of the final context.',
  ],
  goals: [
    'Preserve element type and page provenance from ingestion through the citation.',
    'Combine dense and sparse retrieval without mixing incompatible scores.',
    'Keep images in the candidate set when a related caption is retrieved.',
    'Refuse or flag an answer when the retrieved evidence is not enough.',
  ],
  diagramLabel: 'PaperMind request path, from the current FastAPI and LangGraph modules',
  stages: [
    { title: 'Research UI or API client', detail: 'Upload a PDF, or query a registered document.' },
    { title: 'FastAPI', detail: 'Validates the PDF, assigns X-Request-ID, and serves /documents, /query, and /query/stream.' },
    { title: 'LangGraph', detail: 'Four nodes: ingest, build the indexes, retrieve, then generate.' },
    { title: 'Ingestion', detail: 'PyMuPDF yields TEXT, CAPTION, IMAGE, TABLE, and EQUATION elements, with caption-to-image links.' },
    { title: 'Two embedding spaces', detail: 'all-MiniLM-L6-v2 at 384 dimensions for text. CLIP ViT-B-32 at 512 dimensions for images. The spaces are not concatenated.' },
    { title: 'Indexes', detail: 'Separate FAISS IndexFlatIP indexes, plus Okapi BM25 over text-like elements only.' },
    { title: 'Hybrid retrieval', detail: 'RRF with k=60, then one hop from a caption to its image. The rerank pool is 10.' },
    { title: 'Rerank and answer', detail: 'Text uses a cross-encoder. Images use CLIP. Groq writes the answer with numbered citations.' },
  ],
  stack: [
    { name: 'FAISS IndexFlatIP', why: 'Exact inner-product search is enough for one paper in memory, and it avoids a separate vector database.' },
    { name: 'BM25', why: 'Lexical search keeps exact tokens such as symbols and metric names, which dense search can miss.' },
    { name: 'RRF, k=60', why: 'Ranks are fused without calibrating FAISS scores against BM25 scores.' },
    { name: 'Cross-encoder and CLIP', why: 'The text cross-encoder cannot read pixels, so images are scored on their own CLIP path.' },
    { name: 'Groq', why: 'The repository uses a Groq-hosted open model, default qwen/qwen3.8-27b, behind an OpenAI-compatible client.' },
    { name: 'LangGraph', why: 'The request is a fixed four-node graph with explicit error edges, not an open-ended agent loop.' },
  ],
  decisions: [
    'Text and image vectors stay in separate indexes. There is no projection that forces them into one space.',
    'BM25 does not index raw images. Images enter hybrid text retrieval only through a related caption.',
    'Reranking blends a normalized model score at 0.80 with the normalized RRF rank at 0.20. The repository describes that ratio as a heuristic, not a calibrated probability.',
    'A repeated query can reuse a process-local bundle when the file fingerprint matches. The cache holds at most four bundles and is not a durable vector store.',
    'DeepEval is imported lazily so the API container does not require the evaluation stack at startup.',
  ],
  workflow: [
    'A PDF is parsed into typed elements and chunked. Text chunks use a 1000-character window with 150 characters of overlap.',
    'The query is embedded for FAISS and tokenized for BM25. The two ranked lists are fused with reciprocal rank fusion.',
    'Retrieved captions pull in their linked images. The pool is cut to 10 candidates.',
    'Text candidates are reranked with cross-encoder/ms-marco-MiniLM-L-6-v2. Image candidates are reranked with CLIP cosine similarity.',
    'The top results, default 5, become numbered evidence. The generator must cite those markers. Citation checks and an insufficient-evidence flag sit after generation.',
  ],
  testing:
    'The tests directory contains roughly 570 test functions. They cover parsing, modality isolation, BM25, RRF, both rerankers, generation guards, the API, streaming, and document cache behaviour. Retrieval quality is a separate 8-question benchmark on one sample paper, not a claim about every PDF.',
  results: [
    {
      label: 'Single-paper retrieval benchmark',
      value: 'MRR 0.781 to 0.938',
      note: 'Eight hand-checked questions on one sample paper. Dense-only MRR was 0.78125. Hybrid RRF reached 0.85417. The reranked configuration reached 0.93750. This is not a corpus-level recall result.',
    },
    {
      label: 'Rerank pool 20 to 10',
      value: '452 ms mean rerank',
      note: 'On the recorded CPU profile, mean rerank time fell from 786.27 ms to 452.24 ms. The same benchmark MRR stayed 0.9375.',
    },
    {
      label: 'DeepEval, question 1 only',
      value: 'Four scores at 1.0',
      note: 'Faithfulness, answer relevancy, contextual precision, and contextual recall were 1.0 against a 0.50 threshold. Contextual relevancy was 0.3529 and fell below that threshold. Later questions were incomplete because of Groq rate limits.',
    },
  ],
  limitations: [
    'One document per query. Cross-paper comparison is out of scope.',
    'Indexes live in a four-bundle process cache. They are not stored in Qdrant, Milvus, Chroma, or pgvector.',
    'Relationship expansion is one hop, from a caption to its image.',
    'CLIP was trained on natural images and short captions, so fine print inside a diagram is a weak signal. There is no OCR.',
    'The 8-question set has no extracted tables or equations, so those element types are covered by unit tests rather than that benchmark.',
    'CPU cross-encoder latency is the bottleneck the pool-size change was written to reduce.',
  ],
  future: [
    'A durable index if the system needs to search a library instead of one paper.',
    'A learned blend of reranker scores in place of the fixed 0.80 / 0.20 weights.',
    'A broader evaluation set, including papers that actually contain tables and equations, and a finished DeepEval run that is not cut off by rate limits.',
  ],
  screenshots: [
    {
      src: '/evidence/papermind/ui.png',
      alt: 'PaperMind workspace with sample_paper.pdf ready and an empty question box.',
      caption: 'The research workspace with sample_paper.pdf selected. No question has been sent, and the evidence inspector is empty.',
    },
    {
      src: '/evidence/papermind/answers.png',
      alt: 'Grounded PaperMind answer with numbered citations and the evidence inspector open.',
      caption: 'A grounded answer with numbered citations. The inspector shows retrieved text candidates and the retrieval diagnostics for that query.',
    },
    {
      src: '/evidence/papermind/evalQ.png',
      alt: 'Research question benchmark comparing dense, BM25, hybrid, and reranked retrieval.',
      caption: 'The saved eight-question benchmark. Dense, BM25, hybrid RRF, and hybrid-reranked rows are on screen. This page reports the MRR from that set, not a recall headline.',
    },
    {
      src: '/evidence/papermind/observability.png',
      alt: 'LangSmith trace of a PaperMind Research Query with LangGraph steps.',
      caption: 'A LangSmith trace for the papermind-dev project. One Research Query expands into LangGraph steps, including ingest, build_pipeline, and retrieve.',
    },
  ],
  screenshotNote: '',
}

export default papermind
