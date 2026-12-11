import '../../styles/card.css'
import type { ReactNode } from 'react';

interface CardProps {
    id?: string;
    header?: ReactNode;
    body?: ReactNode;
    footer?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

function Card({ id, header, body, footer, actions, className = '' }: CardProps) {
    return (
        <div id={id} className={`erica-card ${className}`}>
            {header && (
                <div className="card-header">
                    {header}
                </div>
            )}

            <div className="card-body">
                {body}
            </div>

            {footer && (
                <div className="card-footer">
                    {footer}
                </div>
            )}

            {actions}
        </div>
    );
}

export default Card;