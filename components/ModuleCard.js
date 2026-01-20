'use client';

import './ModuleCard.css';

export default function ModuleCard({ icon, title, description, href, color = 'blue', stats, external = false }) {
    return (
        <a
            href={href}
            className="module-card"
            style={{ '--card-color': `var(--color-${color})` }}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
        >
            <div className="module-card-icon">{icon}</div>
            <div className="module-card-content">
                <h3 className="module-card-title">{title}</h3>
                <p className="module-card-description">{description}</p>
                {stats && (
                    <div className="module-card-stats">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-item">
                                <span className="stat-value">{stat.value}</span>
                                <span className="stat-label">{stat.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="module-card-arrow">→</div>
        </a>
    );
}
