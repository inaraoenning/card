import { useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import './ValentineCard.css';
import valentineBg from '../assets/pic.jpeg';

const MEME_PHRASE = {
  emoji: '🎮 ☕',
  line1: 'De todos os mapas do CS2,',
  line2: '— O meu lugar favorito é no seu lobby.',
  extra: '❤️',
};

export default function ValentineCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [photoSrc, setPhotoSrc] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const cardRef = useRef(null);
  const coverRef = useRef(null);
  const innerRef = useRef(null);
  const heartsRef = useRef([]);
  const fileInputRef = useRef(null);

  const spawnHearts = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const container = document.getElementById('hearts-portal');
    if (!container) return;

    for (let i = 0; i < 18; i++) {
      const heart = document.createElement('div');
      heart.classList.add('floating-heart');
      heart.textContent = ['❤️', '💕', '💖', '💗', '💝', '🩷'][Math.floor(Math.random() * 6)];
      heart.style.left = rect.left + Math.random() * rect.width + 'px';
      heart.style.top = rect.top + Math.random() * rect.height + 'px';
      heart.style.fontSize = 14 + Math.random() * 22 + 'px';
      container.appendChild(heart);
      heartsRef.current.push(heart);

      gsap.fromTo(
        heart,
        { opacity: 0, scale: 0, y: 0, x: 0 },
        {
          opacity: 1,
          scale: 1,
          y: -(80 + Math.random() * 140),
          x: (Math.random() - 0.5) * 120,
          duration: 1.2 + Math.random() * 0.8,
          delay: Math.random() * 0.4,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(heart, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => {
                heart.remove();
              },
            });
          },
        },
      );
    }
  }, []);

  const openCard = useCallback(() => {
    if (isAnimating || isOpen) return;
    setIsAnimating(true);

    const cover = coverRef.current;
    const inner = innerRef.current;

    gsap.set(inner, { autoAlpha: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(true);
        setIsAnimating(false);
      },
    });

    // cover flips open (left page rotates like a book)
    tl.to(cover, {
      rotateY: -160,
      transformOrigin: 'left center',
      duration: 1.0,
      ease: 'power3.inOut',
    });
    // reveal inside with fade
    tl.to(
      inner,
      {
        autoAlpha: 1,
        duration: 0.5,
        ease: 'power2.out',
      },
      '-=0.3',
    );

    spawnHearts();
  }, [isAnimating, isOpen, spawnHearts]);

  const closeCard = useCallback(() => {
    if (isAnimating || !isOpen) return;
    setIsAnimating(true);

    const cover = coverRef.current;
    const inner = innerRef.current;

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(false);
        setIsAnimating(false);
      },
    });

    tl.to(inner, { autoAlpha: 0, duration: 0.3 });
    tl.to(
      cover,
      {
        rotateY: 0,
        transformOrigin: 'left center',
        duration: 0.8,
        ease: 'power3.inOut',
      },
      '-=0.1',
    );
  }, [isAnimating, isOpen]);

  const handlePhotoClick = () => fileInputRef.current?.click();
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="scene">
      <div id="hearts-portal" className="hearts-portal" />

      <div className="card-wrapper" ref={cardRef}>
        {/* INNER — rendered behind cover */}
        <div className="card-inner" ref={innerRef}>
          {/* Left side — meme */}
          <div className="card-left">
            <div className="meme-block">
              <div className="meme-emoji">{MEME_PHRASE.emoji}</div>
              <p className="meme-line1">{MEME_PHRASE.line1}</p>
              <p className="meme-line2">{MEME_PHRASE.line2}</p>
              <p className="meme-extra">{MEME_PHRASE.extra}</p>
            </div>
            <div className="divider" />
            <p className="inner-signature">GG WP por ter me conquistado. 💌</p>
          </div>

          {/* Right side — photo */}
          <div className="card-right">
            <p className="photo-label">📸</p>
            <div
              className={`photo-frame ${isDragging ? 'dragging' : ''}`}
              onClick={handlePhotoClick}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
            >
              {photoSrc ? (
                <img src={photoSrc} alt="Nossa foto" className="uploaded-photo" />
              ) : (
                <img src={valentineBg} alt="photo" className="placeholder-img" />
              )}
              <div className="photo-overlay">
                <span className="photo-hint">
                  {photoSrc ? '✏️ Trocar foto' : '📷 Clique ou arraste\numa foto aqui'}
                </span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* COVER — sits on top */}
        <div
          className="card-cover"
          ref={coverRef}
          onClick={isOpen ? undefined : openCard}
          style={{ pointerEvents: isOpen ? 'none' : 'auto' }}
        >
          {/* decorative hearts */}
          <div className="cover-hearts">
            {['💖', '💕', '✨', '💗', '🌹', '💖', '💝', '✨'].map((h, i) => (
              <span key={i} className={`deco-heart deco-heart-${i}`}>
                {h}
              </span>
            ))}
          </div>

          <div className="cover-content">
            <div className="cover-rose">🌹</div>
            <h1 className="cover-title">
              Feliz Dia dos
              <br />
              Namorados
            </h1>
            <div className="cover-hearts-row">💕 💖 💕</div>
            <p className="cover-subtitle">Clique para abrir ✨</p>
          </div>

          {/* book spine shadow */}
          <div className="cover-spine" />
        </div>
      </div>

      {isOpen && (
        <button className="close-btn" onClick={closeCard}>
          ✕ Fechar cartão
        </button>
      )}
    </div>
  );
}
