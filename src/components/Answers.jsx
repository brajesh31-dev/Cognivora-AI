export default function Answers({ messages }) {
  return (
    <ol className="messages" aria-label="Conversation" aria-live="polite">
      {messages.map(({ id, role, text }) => (
        <li key={id} className={role === 'user' ? 'message user' : 'message assistant'}>
          <span className="message-role">{role === 'user' ? 'You' : 'Cognivora AI · Demo'}</span>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  )
}
