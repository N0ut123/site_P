import { useEffect } from 'react';
import pageContent from './page-content.html?raw';

const fallbackImages = [
  'https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/917d6f93-fb36-439a-8c48-884b67b35381_1600w.jpg',
  'https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/4734259a-bad7-422f-981e-ce01e79184f2_1600w.jpg',
  'https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/c543a9e1-f226-4ced-80b0-feb8445a75b9_1600w.jpg',
  'https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/5bab247f-35d9-400d-a82b-fd87cfe913d2_1600w.webp',
  'https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/30104e3c-5eea-4b93-93e9-5313698a7156_1600w.webp',
];

function pickFallback(src) {
  let hash = 0;
  for (let i = 0; i < src.length; i += 1) {
    hash = (hash << 5) - hash + src.charCodeAt(i);
    hash |= 0;
  }
  return fallbackImages[Math.abs(hash) % fallbackImages.length];
}

export default function App() {
  useEffect(() => {
    const cursorPosition = document.querySelector('.grid-lines_cursor-position');
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animateCursor = () => {
      if (cursorPosition) {
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;
        cursorPosition.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(animateCursor);
    };

    document.addEventListener('mousemove', onMouseMove);
    animateCursor();

    const style = document.createElement('style');
    style.textContent = `
      .animate-on-scroll { animation-play-state: paused !important; }
      .animate-on-scroll.animate { animation-play-state: running !important; }
    `;
    document.head.appendChild(style);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' }
    );

    document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));

    const handled = new Set();
    const ensureFallback = (img) => {
      if (!img || !img.src || handled.has(img.src)) return;
      handled.add(img.src);
      img.src = pickFallback(img.src);
    };

    const onImageError = (event) => {
      const el = event.target;
      if (el && el.tagName === 'IMG') ensureFallback(el);
    };

    window.addEventListener('error', onImageError, true);
    document.querySelectorAll('img').forEach((img) => {
      if (img.complete && !img.naturalWidth) ensureFallback(img);
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', onMouseMove);
      observer.disconnect();
      window.removeEventListener('error', onImageError, true);
      style.remove();
    };
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: pageContent }} />;
}
