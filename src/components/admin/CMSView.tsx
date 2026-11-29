import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Edit,
  Trash2,
  Plus,
  Eye,
  Check,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Banner } from '../../types';
import { OptimizedImage } from '../OptimizedImage';

export const CMSView: React.FC = () => {
  const { banners, updateBanner } = useApp();

  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('#ofertas');
  const [image, setImage] = useState('');
  const [badge, setBadge] = useState('');
  const [active, setActive] = useState(true);

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setTitle(banner.title);
    setSubtitle(banner.subtitle);
    setCtaLabel(banner.ctaLabel);
    setCtaUrl(banner.ctaUrl || '#ofertas');
    setImage(banner.image);
    setBadge(banner.badge || '');
    setActive(banner.active !== false);
  };

  const handleToggleActive = (banner: Banner) => {
    updateBanner({
      ...banner,
      active: banner.active === false,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;

    updateBanner({
      ...editingBanner,
      title,
      subtitle,
      ctaLabel,
      ctaUrl,
      image: image.trim() || editingBanner.image,
      badge,
      active,
    });

    setEditingBanner(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
        <div>
          <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
            Gestão de Conteúdo (CMS)
          </span>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 mt-0.5">
            Banners & Vitrine da Home
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure campanhas de obra, promoções de materiais, destinos e visibilidade dos banners rotativos da LM Store.
          </p>
        </div>
      </div>

      {/* Banners List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((banner) => {
          const isActive = banner.active !== false;
          return (
            <div
              key={banner.id}
              className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col justify-between transition-opacity ${
                isActive ? 'border-stone-200' : 'border-stone-200 opacity-75'
              }`}
            >
              <div className="relative aspect-[16/9] bg-stone-100">
                <OptimizedImage
                  src={banner.image}
                  alt={banner.title}
                  width={640}
                  height={360}
                  quality={75}
                  categoryHint="banner"
                  className="w-full h-full"
                />
                <div className="absolute top-2.5 left-2.5 bg-black/65 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Ordem: {banner.order}
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleActive(banner)}
                  className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800/90 text-slate-200'
                  }`}
                >
                  {isActive ? 'Ativo na Vitrine' : 'Oculto'}
                </button>
              </div>

              <div className="p-4 space-y-2 text-xs">
                {banner.badge && (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    {banner.badge}
                  </span>
                )}
                <h3 className="font-display font-bold text-sm text-stone-900">{banner.title}</h3>
                <p className="text-stone-500 text-[11px] line-clamp-2">{banner.subtitle}</p>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-stone-400 text-[11px]">
                    Botão: <strong className="text-stone-700">{banner.ctaLabel}</strong> · {banner.ctaUrl}
                  </span>
                  <button
                    onClick={() => handleEdit(banner)}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Banner Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl border border-stone-200 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-display font-bold text-base text-stone-900">
                Editar Banner Promocional
              </h3>
              <button
                onClick={() => setEditingBanner(null)}
                className="p-1 text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="py-4 space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Título do Banner</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Subtítulo Explicativo</label>
                <textarea
                  rows={2}
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Texto do Botão (CTA)</label>
                  <input
                    type="text"
                    required
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Destino do Clique</label>
                  <select
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                  >
                    <option value="#ofertas">Ofertas da Home (#ofertas)</option>
                    <option value="#cat-estrutura">Estrutura & Alvenaria</option>
                    <option value="#cat-hidraulica">Hidráulica & Encanamento</option>
                    <option value="#cat-eletrica">Elétrica & Iluminação</option>
                    <option value="#cat-acabamento">Pisos & Revestimentos</option>
                    <option value="#cat-tintas">Tintas & Pintura</option>
                    <option value="#cat-ferramentas">Ferramentas & EPIs</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Badge Superior</label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Imagem do Banner (URL)</label>
                  <input
                    type="text"
                    required
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full p-2 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-amber-500"
                />
                <span className="font-semibold text-stone-800">Exibir este banner no carrossel da Home</span>
              </label>

              <div className="pt-3 border-t border-stone-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="flex-1 py-2 bg-stone-100 text-stone-700 font-semibold rounded-xl text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg text-xs cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
