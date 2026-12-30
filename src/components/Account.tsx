import { Cloud, CloudOff } from 'lucide-react'
import { useRange } from '../store'
import { Sheet, Message, Section } from './Common'
import type { Data } from '../model'
function count(d: Data) {
  return (
    d.history.length +
    ' sessions · ' +
    d.saved.length +
    ' routines · ' +
    d.measures.length +
    ' measurements'
  )
}
export function Account() {
  const { sync: s, d, online, show } = useRange()
  const r = s.remote
  return (
    <Sheet title="Account & sync" back>
      <div className="setup-card">
        <div className="inline">
          {s.link ? <Cloud /> : <CloudOff />}
          <h3>{s.link ? 'ChatGPT Sites sync' : 'On this device'}</h3>
        </div>
        <p role="status">{s.label}</p>
        <p>{count(d)}</p>
        {s.link && <p>Last synced version · {new Date(s.link.when).toLocaleString()}</p>}
        {s.guest && online && (
          <a target="_top" className="primary more" href="/signin-with-chatgpt?returnTo=%2F%23account">
            Sign in with ChatGPT
          </a>
        )}
        {!s.guest && (
          <button className="secondary more" disabled={s.disabled} onClick={() => s.run()}>
            {s.link ? 'Sync now' : 'Check account'}
          </button>
        )}
      </div>
      <Section name="Privacy & offline use" />
      <Message>
        Sync is optional. Enabling it sends your history, notes, measurements, routines, schedule,
        favorites, gym profiles, custom exercises and preferences to storage managed by ChatGPT Sites for
        this app. Site administrators may have access. Other visitors cannot see your profile through
        Range. Only link your own device.
      </Message>
      <p>
        Training works offline. Sync resumes with Range open and connected after your workout ends. Live
        timers, API usage and Files backup dates stay on this device. Signing out leaves local data here.
      </p>
      {r && (
        <div className="setup-card">
          <h3 style={{ overflowWrap: 'anywhere' }}>{r.email || 'ChatGPT account'}</h3>
          <p>{r.profile ? count(r.profile) : 'No cloud copy'}</p>
          {r.profile && (
            <>
              <p>{new Date(r.when).toLocaleString()}</p>
              <Message warn>
                Choosing a copy replaces the other one, including notes and preferences. Save a Files
                backup first if you need both.
              </Message>
              <button
                className="secondary more"
                disabled={s.disabled}
                onClick={() => {
                  if (
                    window.confirm('Replace this device’s profile with the cloud copy and enable sync?')
                  )
                    void s.run('pull')
                }}
              >
                Use cloud copy
              </button>
            </>
          )}
          <button
            className="primary more"
            disabled={s.disabled}
            onClick={() => {
              if (
                window.confirm(
                  r.profile
                    ? 'Replace the cloud copy with this profile and enable sync?'
                    : 'Upload this device’s profile and enable automatic sync?',
                )
              )
                void s.run('push')
            }}
          >
            {r.profile ? 'Use this device’s copy' : 'Enable sync'}
          </button>
        </div>
      )}
      <button className="secondary more" onClick={() => show({ kind: 'backups' })}>
        Backup & restore
      </button>
      {s.link && (
        <button className="secondary more" disabled={s.busy} onClick={s.off}>
          Turn off sync on this device
        </button>
      )}
      {(s.link || r?.profile) && (
        <button
          className="text-button"
          disabled={s.disabled}
          onClick={() => {
            if (
              window.confirm(
                'Delete the cloud profile for this account? All devices keep their local copies.',
              )
            )
              void s.run('erase')
          }}
        >
          Delete cloud copy
        </button>
      )}
      {online && !s.guest && (s.link || r) && !s.busy && (
        <a className="secondary more" target="_top" href="/signout-with-chatgpt?returnTo=%2F%23account">
          Sign out of ChatGPT on this site
        </a>
      )}
    </Sheet>
  )
}
