import { useState, useEffect } from "react";
import { getTestimonials } from "./testimonialData";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCommentDots } from '@fortawesome/free-solid-svg-icons';
import TestimonialCard from './testimonialCard/testimonialCard';
import './style.css';

function getCardsPerPage() {
    if (window.matchMedia('(min-width: 992px)').matches) return 3;
    if (window.matchMedia('(min-width: 576px)').matches) return 2;
    return 1;
}

function Testimonials() {
    const [testimonials, setTestimonials] = useState([]);
    const [cardsPerPage, setCardsPerPage] = useState(getCardsPerPage);
    const [page, setPage] = useState(0);
    const [paused, setPaused] = useState(() =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        let active = true;
        getTestimonials().then((reviews) => {
            if (active) setTestimonials(reviews);
        });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        const queries = [
            window.matchMedia('(min-width: 576px)'),
            window.matchMedia('(min-width: 992px)'),
        ];
        const resize = () => {
            setCardsPerPage(getCardsPerPage());
            setPage(0);
        };
        queries.forEach((query) => query.addEventListener('change', resize));
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotion = () => { if (motion.matches) setPaused(true); };
        motion.addEventListener('change', updateMotion);
        return () => {
            queries.forEach((query) => query.removeEventListener('change', resize));
            motion.removeEventListener('change', updateMotion);
        };
    }, []);

    const pageCount = Math.ceil(testimonials.length / cardsPerPage);
    const currentPage = Math.min(page, Math.max(0, pageCount - 1));
    const start = currentPage * cardsPerPage;
    const end = Math.min(start + cardsPerPage, testimonials.length);
    const isPlaying = !paused && !hovered && !focused;

    useEffect(() => {
        if (!isPlaying || pageCount <= 1) return undefined;
        const timer = window.setInterval(() => {
            if (!document.hidden) setPage((previous) => (previous + 1) % pageCount);
        }, 8000);
        return () => window.clearInterval(timer);
    }, [isPlaying, pageCount]);

    const move = (direction) => {
        setPaused(true);
        setPage((currentPage + direction + pageCount) % pageCount);
    };

    return (
        <section className="testimonials text-center my-5" aria-labelledby="testimonials-heading">
            <div className="container">
                <h3 id="testimonials-heading"><FontAwesomeIcon icon={faCommentDots} /> Testimonials</h3>
                <div
                    className="testimonial-carousel"
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Customer reviews"
                    tabIndex={pageCount > 1 ? 0 : undefined}
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    onFocusCapture={() => setFocused(true)}
                    onBlurCapture={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
                    }}
                    onTouchStart={() => setPaused(true)}
                    onKeyDown={(event) => {
                        if (event.target !== event.currentTarget || pageCount <= 1) return;
                        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                            event.preventDefault();
                            move(event.key === 'ArrowRight' ? 1 : -1);
                        }
                    }}
                >
                    <div className="testimonial-grid" style={{ '--reviews-per-page': cardsPerPage }} aria-live={isPlaying ? 'off' : 'polite'}>
                        {testimonials.slice(start, end).map((testimonialInfo, index) => (
                            <TestimonialCard key={start + index} testimonialInfo={testimonialInfo} />
                        ))}
                    </div>
                    {pageCount > 1 && (
                        <div className="testimonial-controls">
                            <button type="button" className="btn btn-outline-secondary" aria-label="Previous reviews" onClick={() => move(-1)}>Previous</button>
                            <span className="testimonial-position">
                                {start + 1 === end ? end : (start + 1) + '–' + end} of {testimonials.length} reviews
                            </span>
                            <button type="button" className="btn btn-outline-secondary" aria-label="Next reviews" onClick={() => move(1)}>Next</button>
                            <button type="button" className="btn btn-outline-secondary" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play automatic review rotation' : 'Pause automatic review rotation'}>
                                {paused ? 'Play' : 'Pause'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default Testimonials;
