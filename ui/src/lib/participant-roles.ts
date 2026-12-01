import type { SongDetails } from '@/lib/api/types'

type Participant = NonNullable<SongDetails['participants']>[string][number]

export interface ParticipantRoleRow {
  role: string
  subRole?: string
  people: Participant[]
}

/** Splits each role's people by `subRole` so e.g. a "performer" who plays
 * guitar and one who plays piano show on separate rows instead of being
 * merged into one undifferentiated list. */
export function groupParticipantsBySubRole(
  participants: SongDetails['participants'],
): ParticipantRoleRow[] {
  const rows: ParticipantRoleRow[] = []
  for (const [role, people] of Object.entries(participants ?? {})) {
    if (role === 'artist' || role === 'albumartist') continue
    const bySubRole = new Map<string, Participant[]>()
    for (const person of people) {
      const key = person.subRole ?? ''
      const group = bySubRole.get(key)
      if (group) group.push(person)
      else bySubRole.set(key, [person])
    }
    for (const [subRole, group] of bySubRole) {
      rows.push({ role, subRole: subRole || undefined, people: group })
    }
  }
  return rows
}
