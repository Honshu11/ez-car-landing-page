import '../style.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faQuoteLeft } from '@fortawesome/free-solid-svg-icons';

TestimonialCard.propTypes = {
    testimonialInfo: PropTypes.object,
};

function TestimonialCard({ testimonialInfo = {} }) {
    const review = typeof testimonialInfo.Review === 'string' ? testimonialInfo.Review : '';
    const [expanded, setExpanded] = useState(false);
    const stars = Number(testimonialInfo.Stars ?? testimonialInfo.Rating);
    const hasStars = Number.isInteger(stars) && stars >= 1 && stars <= 5;
    if (!review.trim()) return null;
    const isLong = review.length > 100;

    return (
        <div className="col">
            <div className="card border-light bg-light text-center xs:vW-90">
                <i className="card-img-top rounded-circle" aria-hidden="true"><FontAwesomeIcon icon={faQuoteLeft} size="2xl" /></i>
                <div className="card-body blockquote">
                    {hasStars && (
                        <div role="img" aria-label={stars + ' out of 5 stars'} style={{ color: '#936000', letterSpacing: '0.1em' }}>
                            <span aria-hidden="true">{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
                        </div>
                    )}
                    <p className="card-text">
                        {expanded || !isLong ? review : review.slice(0, 100) + '…'}
                        {isLong && (
                            <button type="button" className="btn btn-link p-0 ms-1 align-baseline" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                                {expanded ? 'Read less' : 'Read more'}
                            </button>
                        )}
                    </p>
                    <footer className="blockquote-footer text-capitalize"><cite>{testimonialInfo.Name}</cite></footer>
                </div>
            </div>
        </div>
    );
}

export default TestimonialCard;
