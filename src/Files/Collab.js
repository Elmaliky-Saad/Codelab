import * as Y from "yjs"
import { WebrtcProvider } from "y-webrtc"
import { MonacoBinding } from "y-monaco"

export function startSession(roomId, initial) {
  const ydoc = new Y.Doc()
  const provider = new WebrtcProvider("codelab-" + roomId, ydoc)
  const texts = {
    html: ydoc.getText("html"),
    css: ydoc.getText("css"),
    js: ydoc.getText("js"),
  }
  if (initial) {
    ydoc.transact(() => {
      for (const k of ["html", "css", "js"]) {
        if (texts[k].length === 0) texts[k].insert(0, initial[k] ?? "")
      }
    })
  }
  return { ydoc, provider, texts }
}
export function bindEditor(session, key, editor) {
  return new MonacoBinding(
    session.texts[key],
    editor.getModel(),
    new Set([editor]),
    session.provider.awareness
  )
}
export function stopSession(session) {
  session.provider.destroy()
  session.ydoc.destroy()
}
