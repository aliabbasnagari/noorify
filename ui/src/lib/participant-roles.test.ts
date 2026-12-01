import { describe, expect, it } from 'vitest'
import { groupParticipantsBySubRole } from './participant-roles'

describe('groupParticipantsBySubRole', () => {
  it('splits a role into one row per sub-role', () => {
    const rows = groupParticipantsBySubRole({
      performer: [
        { id: '1', name: 'Alice', subRole: 'guitar' },
        { id: '2', name: 'Bob', subRole: 'piano' },
        { id: '3', name: 'Carol', subRole: 'guitar' },
      ],
    })
    expect(rows).toEqual([
      {
        role: 'performer',
        subRole: 'guitar',
        people: [
          { id: '1', name: 'Alice', subRole: 'guitar' },
          { id: '3', name: 'Carol', subRole: 'guitar' },
        ],
      },
      {
        role: 'performer',
        subRole: 'piano',
        people: [{ id: '2', name: 'Bob', subRole: 'piano' }],
      },
    ])
  })

  it('keeps people with no sub-role in one row', () => {
    const rows = groupParticipantsBySubRole({
      composer: [
        { id: '1', name: 'Alice' },
        { id: '2', name: 'Bob' },
      ],
    })
    expect(rows).toEqual([
      {
        role: 'composer',
        subRole: undefined,
        people: [
          { id: '1', name: 'Alice' },
          { id: '2', name: 'Bob' },
        ],
      },
    ])
  })

  it('skips the artist and albumartist roles', () => {
    const rows = groupParticipantsBySubRole({
      artist: [{ id: '1', name: 'Alice' }],
      albumartist: [{ id: '1', name: 'Alice' }],
      composer: [{ id: '2', name: 'Bob' }],
    })
    expect(rows.map((r) => r.role)).toEqual(['composer'])
  })

  it('returns an empty array for no participants', () => {
    expect(groupParticipantsBySubRole(undefined)).toEqual([])
  })
})
