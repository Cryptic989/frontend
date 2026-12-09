import React from 'react';

export function CdacEmblem({ size = 'md' }) {
  const scale = size === 'sm' ? 0.82 : size === 'lg' ? 1.12 : 1;
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        lineHeight: 1.05,
        userSelect: 'none',
      }}
    >
      <span
        style={{
          fontSize: '1.18rem',
          fontWeight: 800,
          color: '#0e7490',
          letterSpacing: '0.04em',
        }}
      >
        सी डैक
      </span>
      <span
        style={{
          fontSize: '1.35rem',
          fontWeight: 900,
          letterSpacing: '0.08em',
          background: 'linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        CDAC
      </span>
    </div>
  );
}

export function CdacBanner({ rightSlot }) {
  return (
    <header
      style={{
        background: 'var(--bg-header-banner)',
        color: '#ffffff',
        padding: '12px 24px',
        boxShadow: 'var(--shadow-md)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid rgba(255,255,255,0.14)',
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              background: 'rgba(255,255,255,0.95)',
              padding: '5px 12px',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            }}
          >
            <CdacEmblem size="sm" />
          </div>
          <div>
            <div style={{ fontSize: '0.88rem', opacity: 0.92, fontWeight: 600 }}>
              प्रगत संगणन विकास केंद्र, नोएडा
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.01em' }}>
              Centre for Development of Advanced Computing, Noida
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
