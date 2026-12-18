/** Only double-hash headings and paragraph breaks have special meaning. */
export default function MovingDetails({ body }: { body: string }) {
  return <div className="moving-details">
    {body.trim().split(/\r?\n\s*\r?\n/).map((section, index) => {
      const [first, ...rest] = section.split(/\r?\n/)
      if (!first.startsWith('## ')) return <p className="seo-copy" key={index}>{section}</p>
      return <section key={index}>
        <h2>{first.slice(3)}</h2>
        {rest.length > 0 && <p className="seo-copy">{rest.join('\n')}</p>}
      </section>
    })}
  </div>
}
