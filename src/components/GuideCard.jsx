export function GuideCard({ loading, tips }) {
    return (
        <article className="guide-card">
            <div className="guide-title">
                <span className="guide-spark">✳</span>
                <div>
                    <p className="eyebrow">A GENTLE NUDGE</p>
                    <h2>Your monthly guide</h2>
                </div>
            </div>
            {loading ? (
                <p className="guide-copy">Gathering your monthly overview…</p>
            ) : (
                tips.map((tip, index) => <p className="guide-copy" key={index}>{tip}</p>)
            )}
            <div className="guide-foot">Simple insights, for your awareness.</div>
        </article>
    );
}