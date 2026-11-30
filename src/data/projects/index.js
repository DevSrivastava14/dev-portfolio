import agenteval from './agenteval.js'
import computegrid from './computegrid.js'
import inferbench from './inferbench.js'
import papermind from './papermind.js'

const projects = [papermind, computegrid, agenteval, inferbench]

export function getProject(slug) {
  return projects.find((project) => project.slug === slug) ?? null
}

export default projects
