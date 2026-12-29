import { useState, useEffect, useRef } from "react";
import { getTestimonials } from "./testimonialData";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCommentDots } from '@fortawesome/free-solid-svg-icons';
import TestimonialCard from './testimonialCard/testimonialCard';
import './style.css';

function Testimonials() {
    const [testimonials, setTestimonials] = useState([]);
    const [expanded, setExpanded] = useState({});
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [touchPaused, setTouchPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(() =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [distance, setDistance] = useState(0);
    const [overflowing, setOverflowing] = useState(false);
    const viewportRef = useRef(null);
    const groupRef = useRef(null);

    useEffect(() => {
        let active = true;
        getTestimonials().then((reviews) => {
            if (active) setTestimonials(reviews);
        });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        media.addEventListener('change', update);
        const outside = (event) => {
            if (!viewportRef.current?.contains(event.target)) setTouchPaused(false);
        };
        document.addEventListener('pointerdown', outside);
        return () => {
            media.removeEventListener('change', update);
            document.removeEventListener('pointerdown', outside);
        };
    }, []);

    useEffect(() => {
        const viewport = viewportRef.current;
        const group = groupRef.current;
        const measure = () => {
            const width = group.getBoundingClientRect().width;
            setDistance(width);
            setOverflowing(width > viewport.clientWidth + 1);
        };
        const observer = new ResizeObserver(measure);
        observer.observe(viewport);
        observer.observe(group);
        measure();
        return () => observer.disconnect();
    }, [testimonials.length]);

    const duplicate = overflowing && !reducedMotion;
    const paused = hovered || focused || touchPaused || Object.values(expanded).some(Boolean);

    useEffect(() => {
        if (!duplicate || paused || distance <= 0) return undefined;
        const viewport = viewportRef.current;
        let position = viewport.scrollLeft % distance;
        let previousTime;
        let frame;
        const advance = (time) => {
            if (previousTime !== undefined && !document.hidden) {
                // Fixed pixels per second keeps the pace steady as reviews are added.
                position = (position + Math.min(time - previousTime, 100) * 0.032) % distance;
                viewport.scrollLeft = position;
            }
            previousTime = time;
            frame = window.requestAnimationFrame(advance);
        };
        frame = window.requestAnimationFrame(advance);
        return () => window.cancelAnimationFrame(frame);
    }, [duplicate, paused, distance]);

    const renderReviews = (copy = false) => testimonials.map((testimonialInfo, index) => (
        <div
            className="testimonial-item"
            key={index}
            data-review-index={index}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <TestimonialCard
                testimonialInfo={testimonialInfo}
                expanded={Boolean(expanded[index])}
                onExpandedChange={(value) => setExpanded((current) => ({ ...current, [index]: value }))}
                duplicate={copy}
            />
        </div>
    ));

    return (
        <section className="testimonials text-center my-5" aria-labelledby="testimonials-heading">
            <div className="container">
                <h3 id="testimonials-heading"><FontAwesomeIcon icon={faCommentDots} /> Testimonials</h3>
                <div
                    className="testimonial-carousel"
                    ref={viewportRef}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Customer reviews. Hover over a review to pause. Swipe or use the keyboard to browse."
                    tabIndex={overflowing ? 0 : undefined}
                    onFocusCapture={() => setFocused(true)}
                    onBlurCapture={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
                    }}
                    onPointerDown={(event) => {
                        if (event.pointerType !== 'mouse') setTouchPaused(true);
                    }}
                >
                    <div className="testimonial-track">
                        <div className="testimonial-set" ref={groupRef}>
                            {renderReviews()}
                        </div>
                        {duplicate && (
                            <div className="testimonial-set" aria-hidden="true">
                                {renderReviews(true)}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Testimonials;

