import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import emsApi from '../lib/emsApi'
import apiClient from '../lib/apiClient'
import { resourceConfig } from '../lib/resources'
import { useAuth } from '../context/AuthContext'

const toDisplay = (value) => {
  if (value === null || typeof value === 'undefined' || value === '') return '-'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') {
    if (value.name) return value.name
    if (value.employeeId) return value.employeeId
    if (value._id) return value._id
    return JSON.stringify(value)
  }
  return String(value)
}

const ResourceManagerPage = () => {
  const { staffUser } = useAuth()
  const { resource } = useParams()
  const config = resourceConfig[resource]
  const isAdmin = staffUser?.role === 'admin'

  const [items, setItems] = useState([])
  const [payloadText, setPayloadText] = useState('')
  const [editId, setEditId] = useState('')
  const [formState, setFormState] = useState({})
  const [advancedMode, setAdvancedMode] = useState(false)

  const [staffUsers, setStaffUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [shifts, setShifts] = useState([])
  const [salaryStructures, setSalaryStructures] = useState([])

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const title = useMemo(() => config?.label || 'Unknown Resource', [config])
  const hasStructuredForm = !!(config && Array.isArray(config.fields) && config.fields.length)
  const hasTable = !!(config && Array.isArray(config.columns) && config.columns.length)

  const relationOptions = {
    staffUsers,
    departments,
    shifts,
    salaryStructures,
  }

  const load = async () => {
    if (!config) return
    setLoading(true)
    setError('')
    try {
      const data = await emsApi.list(resource)
      setItems(data?.[config.responseKey] || [])
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load resource')
    } finally {
      setLoading(false)
    }
  }

  const loadRelations = async () => {
    const relationNames = (config?.fields || [])
      .filter((f) => f.type === 'relation')
      .map((f) => f.relation)

    if (!relationNames.length) return

    try {
      const calls = []
      if (relationNames.includes('staffUsers')) calls.push(apiClient.get('/api/staff'))
      if (relationNames.includes('departments')) calls.push(emsApi.list('departments'))
      if (relationNames.includes('shifts')) calls.push(emsApi.list('shifts'))
      if (relationNames.includes('salaryStructures')) calls.push(emsApi.list('salaryStructures'))

      const results = await Promise.all(calls)
      let idx = 0
      if (relationNames.includes('staffUsers')) {
        const r = results[idx++]
        setStaffUsers(r?.data?.staffUsers || [])
      }
      if (relationNames.includes('departments')) {
        const r = results[idx++]
        setDepartments(r?.departments || [])
      }
      if (relationNames.includes('shifts')) {
        const r = results[idx++]
        setShifts(r?.shifts || [])
      }
      if (relationNames.includes('salaryStructures')) {
        const r = results[idx++]
        setSalaryStructures(r?.salaryStructures || [])
      }
    } catch {
      // keep UI usable even if relation data fails
    }
  }

  const resetFormFromTemplate = () => {
    if (!hasStructuredForm) {
      setFormState({})
      return
    }

    const template = config.template || {}
    const next = {}
    for (const f of config.fields) {
      const raw = template[f.name]
      if (typeof raw === 'undefined') {
        if (f.type === 'checkbox') next[f.name] = false
        else if (f.type === 'multiselect') next[f.name] = []
        else next[f.name] = ''
      } else {
        next[f.name] = raw
      }
    }
    setFormState(next)
  }

  useEffect(() => {
    if (!config) return
    setPayloadText(JSON.stringify(config.template || {}, null, 2))
    setEditId('')
    resetFormFromTemplate()
    load()
    loadRelations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource])

  if (!config) {
    return <p>Resource not found.</p>
  }

  const startEdit = (item) => {
    setEditId(item._id)
    setPayloadText(JSON.stringify(item, null, 2))

    if (!hasStructuredForm) return

    const next = {}
    for (const f of config.fields) {
      const raw = item[f.name]
      if (f.type === 'relation' && raw && typeof raw === 'object') {
        next[f.name] = raw._id || ''
      } else if (f.type === 'date' && raw) {
        next[f.name] = new Date(raw).toISOString().slice(0, 10)
      } else {
        next[f.name] = raw ?? (f.type === 'multiselect' ? [] : '')
      }
    }
    setFormState(next)
  }

  const cancelEdit = () => {
    setEditId('')
    setPayloadText(JSON.stringify(config.template || {}, null, 2))
    resetFormFromTemplate()
  }

  const parseJsonPayload = () => {
    const parsed = JSON.parse(payloadText)
    delete parsed._id
    delete parsed.createdAt
    delete parsed.updatedAt
    delete parsed.__v
    return parsed
  }

  const buildStructuredPayload = () => {
    const payload = {}
    for (const f of config.fields || []) {
      let v = formState[f.name]

      if (f.type === 'number') {
        v = v === '' || v === null || typeof v === 'undefined' ? undefined : Number(v)
      }
      if (f.type === 'checkbox') v = !!v
      if (f.type === 'multiselect' && !Array.isArray(v)) v = []
      if (f.type !== 'checkbox' && v === '') v = undefined

      payload[f.name] = v
    }
    return payload
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!isAdmin) return
    setError('')

    try {
      const payload = hasStructuredForm ? buildStructuredPayload() : parseJsonPayload()
      await emsApi.create(resource, payload)
      cancelEdit()
      await load()
    } catch (e) {
      if (e instanceof SyntaxError) {
        setError('Invalid JSON payload')
      } else {
        setError(e?.response?.data?.message || 'Create failed')
      }
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!editId || !isAdmin) return
    setError('')

    try {
      const payload = hasStructuredForm ? buildStructuredPayload() : parseJsonPayload()
      await emsApi.update(resource, editId, payload)
      cancelEdit()
      await load()
    } catch (e) {
      if (e instanceof SyntaxError) {
        setError('Invalid JSON payload')
      } else {
        setError(e?.response?.data?.message || 'Update failed')
      }
    }
  }

  const handleDelete = async (id) => {
    if (!isAdmin) return
    setError('')
    try {
      await emsApi.remove(resource, id)
      await load()
    } catch (e) {
      setError(e?.response?.data?.message || 'Delete failed')
    }
  }

  const renderRelationLabel = (relation, item) => {
    const list = relationOptions[relation] || []
    if (!Array.isArray(list)) return item._id
    if (relation === 'staffUsers') {
      return `${item.employeeId || '-'} - ${item.name || item.email || item._id}`
    }
    if (relation === 'departments') return item.name || item.code || item._id
    if (relation === 'shifts') return item.name || item.code || item._id
    if (relation === 'salaryStructures') return `${item.currency || ''} ${item.basicSalary || ''} (${item._id})`
    return item.name || item._id
  }

  const renderFieldInput = (field) => {
    const val = formState[field.name]

    if (field.type === 'relation') {
      const list = relationOptions[field.relation] || []
      return (
        <select
          required={field.required}
          value={val || ''}
          onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.value }))}
        >
          <option value=''>-- Select --</option>
          {list.map((it) => (
            <option key={it._id} value={it._id}>
              {renderRelationLabel(field.relation, it)}
            </option>
          ))}
        </select>
      )
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          rows={3}
          value={val || ''}
          onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.value }))}
        />
      )
    }

    if (field.type === 'date') {
      return (
        <input
          type='date'
          required={field.required}
          value={val || ''}
          onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.value }))}
        />
      )
    }

    if (field.type === 'select') {
      return (
        <select
          value={val || (field.options?.[0] || '')}
          onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.value }))}
        >
          {(field.options || []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }

    if (field.type === 'multiselect') {
      return (
        <select
          multiple
          value={Array.isArray(val) ? val : []}
          onChange={(e) =>
            setFormState((s) => ({
              ...s,
              [field.name]: Array.from(e.target.selectedOptions).map((o) => o.value),
            }))
          }
        >
          {(field.options || []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }

    if (field.type === 'checkbox') {
      return (
        <input
          type='checkbox'
          checked={!!val}
          onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.checked }))}
        />
      )
    }

    return (
      <input
        type={field.type === 'number' ? 'number' : 'text'}
        required={field.required}
        value={val || ''}
        onChange={(e) => setFormState((s) => ({ ...s, [field.name]: e.target.value }))}
      />
    )
  }

  const renderColumnValue = (item, col) => {
    if (col === 'employeeId') {
      if (item.staffUserId && typeof item.staffUserId === 'object') return item.staffUserId.employeeId || '-'
      const found = staffUsers.find((s) => String(s._id) === String(item.staffUserId))
      return found?.employeeId || '-'
    }

    if (col === 'name') {
      if (item.staffUserId && typeof item.staffUserId === 'object') return item.staffUserId.name || '-'
      const found = staffUsers.find((s) => String(s._id) === String(item.staffUserId))
      return found?.name || '-'
    }

    if (col === 'email') {
      if (item.staffUserId && typeof item.staffUserId === 'object') return item.staffUserId.email || '-'
      const found = staffUsers.find((s) => String(s._id) === String(item.staffUserId))
      return found?.email || '-'
    }

    if (col === 'department') {
      const dep = item.departmentId
      if (dep && typeof dep === 'object') return dep.name || dep.code || dep._id
      const found = departments.find((d) => String(d._id) === String(dep))
      return found?.name || dep || '-'
    }

    const value = item[col]
    return toDisplay(value)
  }

  return (
    <section>
      <h1>{title}</h1>
      <p className='muted'>Endpoint: {emsApi.endpoints[resource]}</p>
      {error ? <p className='error'>{error}</p> : null}

      <div className='split'>
        <div className='panel'>
          <h3>{editId ? `Edit ${title.slice(0, -1)}` : `Create ${title.slice(0, -1)}`}</h3>

          <form onSubmit={editId ? handleUpdate : handleCreate} className='panel-form'>
            {hasStructuredForm ? (
              <>
                {config.fields.map((f) => (
                  <div key={f.name} style={{ marginBottom: 10 }}>
                    <label>{f.label || f.name}</label>
                    {renderFieldInput(f)}
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {editId ? (
                    <>
                      <button type='submit' disabled={!isAdmin}>Update</button>
                      <button type='button' onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <button type='submit' disabled={!isAdmin}>Create</button>
                  )}
                  <label style={{ marginLeft: 'auto' }}>
                    <input
                      type='checkbox'
                      checked={advancedMode}
                      onChange={(e) => setAdvancedMode(e.target.checked)}
                    />{' '}
                    Advanced JSON
                  </label>
                </div>

                {advancedMode ? (
                  <textarea
                    rows={10}
                    value={payloadText}
                    onChange={(e) => setPayloadText(e.target.value)}
                  />
                ) : null}
              </>
            ) : (
              <>
                <textarea rows={18} value={payloadText} onChange={(e) => setPayloadText(e.target.value)} />
                <div className='action-row'>
                  {editId ? (
                    <>
                      <button type='submit' disabled={!isAdmin}>Update</button>
                      <button type='button' onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <button type='submit' disabled={!isAdmin}>Create</button>
                  )}
                </div>
              </>
            )}

            {!isAdmin ? <p className='muted'>Read-only mode: only admins can create/update/delete.</p> : null}
          </form>
        </div>

        <div className='panel'>
          <h3>Records ({items.length})</h3>
          {loading ? <p>Loading...</p> : null}

          {hasTable ? (
            <table className='records-table' style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {config.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                  <th>actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    {config.columns.map((c) => (
                      <td key={c} style={{ padding: 8, borderBottom: '1px solid #eee' }}>
                        {renderColumnValue(item, c)}
                      </td>
                    ))}
                    <td style={{ padding: 8, borderBottom: '1px solid #eee' }}>
                      <div className='action-row'>
                        <button type='button' onClick={() => startEdit(item)} disabled={!isAdmin}>Edit</button>
                        <button
                          className='danger-btn'
                          type='button'
                          onClick={() => handleDelete(item._id)}
                          disabled={!isAdmin}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className='records'>
              {items.map((item) => (
                <div className='record' key={item._id}>
                  <pre>{JSON.stringify(item, null, 2)}</pre>
                  <div className='action-row'>
                    <button type='button' onClick={() => startEdit(item)} disabled={!isAdmin}>Edit</button>
                    <button
                      className='danger-btn'
                      type='button'
                      onClick={() => handleDelete(item._id)}
                      disabled={!isAdmin}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default ResourceManagerPage
