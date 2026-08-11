import React, { useState, useEffect } from "react"
import { Loader2, Clock } from "lucide-react"
import api from "../../../services/api"

interface Note {
  id: number
  content: string
  created_at: string
}

interface OpportunityNotesProps {
  jobId: number
  mock?: boolean
}

const MOCK_INITIAL_NOTES: Note[] = [
  {
    id: 1,
    content:
      "Hablé con Juan Carlos, se mostró muy interesado en avanzar. Quedamos en llamarnos la semana que viene.",
    created_at: "2026-07-15T14:30:00Z",
  },
  {
    id: 2,
    content: "Envié propuesta comercial por mail, a la espera de respuesta.",
    created_at: "2026-07-10T09:15:00Z",
  },
]

const OpportunityNotes: React.FC<OpportunityNotesProps> = ({
  jobId,
  mock = false,
}: OpportunityNotesProps) => {
  const [notes, setNotes] = useState<Note[]>(mock ? MOCK_INITIAL_NOTES : [])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newNote, setNewNote] = useState("")
  const [error, setError] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState("")

  const fetchNotes = async () => {
    if (mock) return
    try {
      setLoading(true)
      const response = await api.get(`/profiles/job-results/${jobId}/notes/`)
      setNotes(response.data)
      setError(null)
    } catch (err) {
      console.error("Error fetching notes:", err)
      setError("No se pudieron cargar las notas.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, mock])

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.trim()) return

    if (mock) {
      const fakeNote: Note = {
        id: Date.now(),
        content: newNote.trim(),
        created_at: new Date().toISOString(),
      }
      setNotes((prev) => [fakeNote, ...prev])
      setNewNote("")
      return
    }

    try {
      setAdding(true)
      const response = await api.post(`/profiles/job-results/${jobId}/notes/`, {
        content: newNote.trim(),
      })
      setNotes([response.data, ...notes])
      setNewNote("")
      setError(null)
    } catch (err) {
      console.error("Error adding note:", err)
      setError("Error al guardar la nota.")
    } finally {
      setAdding(false)
    }
  }

  // 👇 eliminar (mock)
  const handleDeleteNote = (id: number) => {
    if (!mock) return // TODO: conectar DELETE real cuando el back lo soporte
    setNotes((prev) => prev.filter((note) => note.id !== id))
  }

  // 👇 arrancar edición (mock)
  const startEditing = (note: Note) => {
    if (!mock) return
    setEditingId(note.id)
    setEditValue(note.content)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditValue("")
  }

  const saveEditing = (id: number) => {
    const trimmed = editValue.trim()
    if (!trimmed) return
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, content: trimmed } : note,
      ),
    )
    setEditingId(null)
    setEditValue("")
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  return (
    <div className="flex flex-col gap-2 pt-10">
      {error && (
        <div className="text-red-500 text-sm mb-4 bg-red-50 p-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto mb-4 pr-2 space-y-3 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-[#F5F5F5] rounded-2xl px-5 py-4 w-[567px] flex flex-col items-center justify-center text-center">
            <p className="text-sm font-semibold text-gray-500">
              No hay notas registradas aún.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Puedes llevar un registro y seguimiento del contacto.
            </p>
          </div>
        ) : (
          notes.map((note: Note) => (
            <div
              key={note.id}
              className="bg-white border border-gray-200 rounded-2xl min-h-[99] w-[567px] py-2 px-3 flex flex-col justify-between gap-3"
            >
              {editingId === note.id ? (
                <>
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-sm font-semibold text-gray-700 mt-1 w-full resize-none outline-none p-2"
                    rows={2}
                    autoFocus
                  />
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={cancelEditing}
                      className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => saveEditing(note.id)}
                      className="text-xs text-brand-textPrimary font-semibold hover:opacity-70 transition-opacity"
                    >
                      Guardar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-sm font-semibold text-gray-700 mt-1">
                      {note.content}
                    </p>
                    {mock && (
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-gray-300 hover:text-red-400 transition-colors text-xs flex-shrink-0"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <Clock className="w-3 h-3" />
                      {formatDate(note.created_at)}
                    </span>
                    {mock && (
                      <button
                        onClick={() => startEditing(note)}
                        className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Note Form */}
      <form
        onSubmit={handleAddNote}
        className="bg-[#EEF8F8] rounded-2xl h-[62px] px-4 flex gap-2"
      >
        <textarea
          value={newNote}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setNewNote(e.target.value)
          }
          placeholder="Escribí una nueva nota o registro de la conversación..."
          className="w-full text-sm focus:outline-none resize-none bg-[#EEF8F8] py-3"
          rows={2}
          onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleAddNote(e as unknown as React.FormEvent)
            }
          }}
          disabled={adding}
        />
        <button className="text-brand-textPrimary text-xs font-semibold hover:opacity-70 transition-opacity">
          Agregar
        </button>
      </form>
      <style
        dangerouslySetInnerHTML={{
          __html: `
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #e2e8f0;
                    border-radius: 20px;
                }
            `,
        }}
      />
    </div>
  )
}

export default OpportunityNotes
