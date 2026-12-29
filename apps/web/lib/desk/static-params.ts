import { MEMBERS, PROJECTS, TASKS } from '@/lib/desk/model'

/** Seed project ids prerendered for the Desk demo. */
export function deskProjectStaticParams() {
  return PROJECTS.map(({ id }) => ({ id }))
}

/** Seed task ids prerendered for the Desk demo. */
export function deskTaskStaticParams() {
  return TASKS.map(({ id }) => ({ id }))
}

/** Seed member ids prerendered for the Desk demo. */
export function deskMemberStaticParams() {
  return MEMBERS.map(({ id }) => ({ id }))
}
