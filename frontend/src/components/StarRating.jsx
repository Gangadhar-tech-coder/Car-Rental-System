import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

export default function StarRating({ rating = 0, onRate = null, size = 'md' }) {
    const sizeClasses = {
        sm: 'text-sm gap-0.5',
        md: 'text-lg gap-0.5',
        lg: 'text-2xl gap-1',
    };

    const interactive = typeof onRate === 'function';

    const renderStars = () => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            if (interactive) {
                stars.push(
                    <button
                        key={i}
                        type="button"
                        onClick={() => onRate(i)}
                        className="text-accent-400 hover:scale-110 transition-transform focus:outline-none"
                    >
                        {i <= rating ? <FaStar /> : <FaRegStar />}
                    </button>
                );
            } else {
                if (rating >= i) {
                    stars.push(<FaStar key={i} className="text-accent-400" />);
                } else if (rating >= i - 0.5) {
                    stars.push(<FaStarHalfAlt key={i} className="text-accent-400" />);
                } else {
                    stars.push(<FaRegStar key={i} className="text-surface-300" />);
                }
            }
        }
        return stars;
    };

    return (
        <div className={`inline-flex items-center ${sizeClasses[size] || sizeClasses.md}`}>
            {renderStars()}
        </div>
    );
}
