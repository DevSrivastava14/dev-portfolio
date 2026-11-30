const agenteval = {
  slug: 'agenteval',
  name: 'AgentEval',
  kicker: 'Agent evaluation',
  summary:
    'A reproducible harness that runs a tool-using refund agent, scores the trace and the answer separately, and keeps judge failures visible.',
  highlight: 'One saved Full run: 26 cases, seven metrics, and a case pass rate of 1/26. A judge score is not treated as ground truth.',
  technologies: ['LangGraph', 'DeepEval', 'Groq', 'React'],
  repository: 'https://github.com/DevSrivastava14/AgentEval',
  overview:
    'AgentEval runs a fixed dataset through a LangGraph refund agent, then scores the run with seven DeepEval metrics. Six of those metrics normally ask NVIDIA Nemotron for a judgment. Tool Correctness does not. The run is stored as validated JSON and opened in a read-only React dashboard. The platform does not claim that a high score means the agent is correct.',
  problem: [
    'A fluent final sentence can hide a wrong tool, a wrong argument, or a refund the catalog does not allow.',
    'An LLM judge can fail to return usable JSON. Recording that failure as a zero mixes an evaluation error with a real low score.',
    'A single score cannot say whether the trace, the tool call, and the customer-facing answer each held up.',
  ],
  goals: [
    'Keep deterministic eligibility separate from the LLM judge.',
    'Store the trace with the case so a score can be inspected.',
    'Represent a schema failure as a null score and an error, not as zero.',
    'Save runs so two of them can be compared without rescoring.',
  ],
  diagramLabel: 'AgentEval path from the dataset profiles to the read-only Observatory',
  stages: [
    { title: 'Dataset v1', detail: 'Quick is 6 cases, Standard is 18, Full is 26 scoring records. Quick sits inside Standard, and Standard sits inside Full.' },
    { title: 'Runner', detail: 'evaluations/eval_all.py calls the agent, then calls DeepEval evaluate() once.' },
    { title: 'Refund agent', detail: 'LangGraph via create_agent. Chat model is Groq openai/gpt-oss-120b. Temperature is configured as 0. Tools cover purchase history, the date, a calculator, and the ticket.' },
    { title: 'Eligibility', detail: 'issue_refund_ticket recomputes the 30-day window and the catalog total. A separate offline checker compares calls with policy and is not on the live runner path.' },
    { title: 'Judge', detail: 'NVIDIA Nemotron through the OpenAI-compatible API at integrate.api.nvidia.com. Tool Correctness compares tools and arguments in DeepEval and does not call the judge.' },
    { title: 'Run file', detail: 'A validated agenteval-run-v1 JSON document. Status is completed, partial, or failed. completed does not mean the agent passed.' },
    { title: 'Observatory', detail: 'FastAPI allows GET only. The React app reads runs, metrics, traces, failures, and differences. It does not start an evaluation.' },
  ],
  stack: [
    { name: 'LangGraph', why: 'The agent is a tool loop with an in-memory checkpointer, which is the behaviour the trace metrics need to see.' },
    { name: 'DeepEval', why: 'One evaluate() call scores the sealed cases and supplies the trace callback. The runner writes the file. DeepEval does not.' },
    { name: 'Groq and NVIDIA', why: 'The agent and the judge are different models on different providers, so a failure of one is not hidden inside the other.' },
    { name: 'FastAPI and React', why: 'The dashboard is a reader. Keeping writes out of the API means the UI cannot silently start a paid evaluation run.' },
  ],
  decisions: [
    'Deterministic ticket eligibility and the LLM judge answer different questions. The live runner does not call the offline tool-policy checker.',
    'A schema failure is stored as score null, success false, and an error string. Means skip nulls, so a broken judge response is not averaged in as zero.',
    'Plan Quality and Plan Adherence can receive 1.0 from DeepEval’s empty-plan branch without a judge call. That library behaviour is recorded, not hidden.',
    'Dataset v1 freezes the agent clock at 2026-11-04. The original seven-golden path does not.',
    'The Compare view reads stored verdicts. It does not rescore them.',
  ],
  workflow: [
    'Choose a profile. The profile flag requires the dataset-v1 flag.',
    'Each case is a new conversation. The callback records the nested trace before evaluate() runs.',
    'Seven metrics are scored in one pass: Task Completion, Step Efficiency, Plan Quality, Plan Adherence, Argument Correctness, Tool Correctness, and Answer Correctness.',
    'Thresholds are 0.8, except Tool Correctness at 0.9. A case passes only when every evaluated metric succeeds.',
    'The runner validates the document and writes it under evaluation_runs/. That directory is gitignored. The Observatory only reads what is already on disk.',
  ],
  testing:
    'Offline tests do not call Groq or NVIDIA. The repository documents unittest modules for the dataset, profiles, run store, schema responses, tool policy, trace evidence, and the read-only API, plus frontend tests. Those tests check the harness. They do not certify the agent.',
  results: [
    {
      label: 'Full run 199f97a6',
      value: '1 of 26 cases passed',
      note: 'Status completed means every selected case finished, not that the agent passed. One case, legacy-03, passed all seven metrics. Twenty-five cases failed at least one.',
    },
    {
      label: 'Task Completion mean',
      value: '0.952',
      note: '24 passes, 1 scored failure, 1 evaluation error. The error is excluded from the mean.',
    },
    {
      label: 'Tool Correctness mean',
      value: '0.901',
      note: '24 passes and 2 scored failures. This metric does not call the judge.',
    },
    {
      label: 'Plan Quality mean',
      value: '0.438',
      note: '3 passes, 21 scored failures, 2 evaluation errors. A strong answer score would not have shown this.',
    },
    {
      label: 'Judge errors',
      value: '6 empty responses',
      note: 'Each was empty after two attempts, on legacy-05, d6-07, and d6-12. They are stored as errors, not as zeroes.',
    },
  ],
  limitations: [
    'These figures describe one run of one agent, one dataset, and one judge. They are not a model ranking and not a reliability guarantee.',
    'The LLM judge is not ground truth. Answer Correctness compares the answer with the dataset’s expected decision. It does not prove the decision.',
    'Saved run JSON is local. A fresh clone has the runner and the tests, not this Full run, until an evaluation is written.',
    'The API has no route that starts a run. A new evaluation spends Groq and NVIDIA quota and is paced by the client limiter.',
    'langchain-nvidia-ai-endpoints is installed and is not the client the judge uses.',
  ],
  future: [
    'Publish a redacted run fixture so the dashboard can be opened without repeating a paid Full evaluation.',
    'Keep the offline policy checker visible beside the judge, without folding the two into one score.',
  ],
  screenshots: [
    {
      src: '/evidence/agenteval/overview.png',
      alt: 'Observatory register with the Full run listed as the latest saved run.',
      caption: 'Local register while it was reading Full run 199f97a6. A fresh clone does not contain this run file.',
    },
    {
      src: '/evidence/agenteval/run-summary.png',
      alt: 'Run summary with case status counts and seven stored metric aggregates.',
      caption: 'Run summary for that Full run. Completed status and a passing case are different facts.',
    },
    {
      src: '/evidence/agenteval/metrics.png',
      alt: 'Metrics page showing stored means for the seven evaluation metrics.',
      caption: 'Stored metric means. The dashboard reads the saved floats. It does not rescore the run.',
    },
    {
      src: '/evidence/agenteval/failures.png',
      alt: 'Failure analysis separating empty tool lists, judge errors, and numeric failures.',
      caption: 'Failure view. Judge errors stay separate from numeric failures, and an empty tool list stays separate from both.',
    },
    {
      src: '/evidence/agenteval/trace.png',
      alt: 'Trace view for case 10 showing stored tool calls and match flags.',
      caption: 'Trace for case 10, record d6-07, with the stored tool calls and match flags.',
    },
  ],
  screenshotNote: '',
}

export default agenteval
