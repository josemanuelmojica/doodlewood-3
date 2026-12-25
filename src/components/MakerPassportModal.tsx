import React, { useMemo, useState } from 'react';
import { craftRecipeToDataUri, recipeFromSeed } from '../core/craftEngine';
import { audio } from '../core/music';
import {
  CRAFT_BADGES,
  MAKER_RIBBON_COLORS,
  createMakerProfile,
  getDailyCraftChallenge,
} from '../core/passportEngine';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type { CraftBodyId, DailyCraftChallenge, MakerProfile } from '../types';

interface MakerPassportModalProps {
  open: boolean;
  profiles: MakerProfile[];
  activeProfile: MakerProfile;
  calm: boolean;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: MakerProfile) => void;
  onLaunchChallenge: (challenge: DailyCraftChallenge) => void;
  onCompleteDailyChallenge: (dateKey: string) => void;
}

const AVATAR_BODIES: { id: CraftBodyId; label: string }[] = [
  { id: 'frog', label: 'Frog' },
  { id: 'owl', label: 'Owl' },
  { id: 'fox', label: 'Fox' },
  { id: 'bear', label: 'Bear' },
  { id: 'bunny', label: 'Bunny' },
  { id: 'cat', label: 'Cat' },
  { id: 'bot', label: 'Bot' },
  { id: 'bird', label: 'Bird' },
];

export function makerAvatarUri(profile: MakerProfile): string {
  const base = recipeFromSeed(42);
  return craftRecipeToDataUri({
    ...base,
    body: profile.avatarBody,
    material: 'felt',
    primaryColor: profile.avatarColor,
    accentColor: '#fffaf0',
    eyes: 'googly',
    headgear: 'none',
    accessory: 'none',
  });
}

export function MakerPassportModal({
  open,
  profiles,
  activeProfile,
  calm,
  onClose,
  onSelectProfile,
  onAddProfile,
  onLaunchChallenge,
  onCompleteDailyChallenge,
}: MakerPassportModalProps) {
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBody, setNewBody] = useState<CraftBodyId>('fox');
  const [newColor, setNewColor] = useState<string>(MAKER_RIBBON_COLORS[1].hex);
  const [formError, setFormError] = useState<string | null>(null);

  const todayChallenge = useMemo(() => getDailyCraftChallenge(), []);
  const challengeStamped = activeProfile.completedChallengeDates.includes(todayChallenge.dateKey);

  if (!open) return null;

  function handleCreateProfile(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newName.trim();
    if (cleaned.length < 1) {
      setFormError('Please type a maker name.');
      return;
    }
    if (profiles.length >= 6) {
      setFormError('Up to 6 family maker profiles can be stored on this device.');
      return;
    }
    const created = createMakerProfile({
      id: `maker-${makeHexId()}`,
      name: cleaned,
      avatarBody: newBody,
      avatarColor: newColor,
      ribbonColor: newColor,
    });
    audio.playTone(587.33, 'chime', 0.22);
    onAddProfile(created);
    setNewName('');
    setFormError(null);
    setAddingNew(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Family Maker Profiles and Craft Badge Passport"
      data-testid="maker-passport-modal"
      className="fixed inset-0 z-[72] flex items-center justify-center bg-[#2b2a33]/55 p-3 sm:p-5 no-print"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border-3 border-[#2b2a33]/25 bg-[#f7f1e1] p-5 sm:p-6 shadow-[0_14px_38px_rgba(43,42,51,0.38)] space-y-5"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="h-14 w-14 rounded-2xl border-2 border-[#2b2a33]/25 p-1 flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${activeProfile.ribbonColor}28` }}
            >
              <img
                src={makerAvatarUri(activeProfile)}
                alt={activeProfile.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
                {activeProfile.name}'s Craft Passport
              </h2>
              <p className="m-0 text-xs text-[#5d5560] tabular-nums">
                {activeProfile.earnedBadgeIds.length} of {CRAFT_BADGES.length} stitched badges earned ·{' '}
                {activeProfile.completedChallengeDates.length} daily challenges stamped
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-maker-passport"
            onClick={onClose}
            className="dw-btn min-h-[38px] py-1 px-3 text-xs"
          >
            Done
          </button>
        </div>

        {/* Family Maker Switcher */}
        <section className="rounded-2xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#5d5560]">
              Family Maker Profiles ({profiles.length}/6)
            </span>
            {profiles.length < 6 && (
              <button
                type="button"
                data-testid="toggle-add-maker"
                onClick={() => {
                  setAddingNew(v => !v);
                  setFormError(null);
                }}
                className="dw-btn dw-btn-sun min-h-[34px] py-1 px-2.5 text-xs"
              >
                <Pic name="plus" size={14} />
                <span>{addingNew ? 'Cancel' : 'Add Family Maker'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {profiles.map(prof => {
              const active = prof.id === activeProfile.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  data-testid={`switch-profile-${prof.id}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    onSelectProfile(prof.id);
                  }}
                  className={`rounded-xl border-2 px-3 py-2 flex items-center gap-2 text-left transition-colors ${
                    active
                      ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                      : 'border-[#2b2a33]/15 bg-[#f7f1e1] hover:bg-[#ffe9c4]'
                  }`}
                >
                  <img
                    src={makerAvatarUri(prof)}
                    alt={prof.name}
                    className="h-8 w-8 object-contain shrink-0"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#2b2a33]">{prof.name}</div>
                    <div className="text-[10px] text-[#5d5560] tabular-nums">
                      {prof.earnedBadgeIds.length}/{CRAFT_BADGES.length} badges
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {addingNew && (
            <form
              onSubmit={handleCreateProfile}
              className="pt-3 border-t border-dashed border-[#2b2a33]/18 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-bold text-[#5d5560] mb-1">Maker Name</span>
                  <input
                    type="text"
                    data-testid="new-maker-name-input"
                    value={newName}
                    maxLength={24}
                    placeholder="Maya, Leo, Grandma..."
                    onChange={e => setNewName(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#f7f1e1] px-3 py-2 text-sm font-bold text-[#2b2a33]"
                  />
                </label>
                <div>
                  <span className="block text-xs font-bold text-[#5d5560] mb-1">Ribbon Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {MAKER_RIBBON_COLORS.map(c => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.label}
                        onClick={() => setNewColor(c.hex)}
                        style={{ backgroundColor: c.hex }}
                        className={`h-8 w-8 rounded-lg border-2 ${
                          newColor === c.hex ? 'border-[#2b2a33] scale-110' : 'border-[#2b2a33]/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#5d5560] mb-1">Cut-Paper Avatar</span>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {AVATAR_BODIES.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setNewBody(b.id)}
                      className={`rounded-lg border-2 py-1.5 px-1 text-xs font-bold ${
                        newBody === b.id
                          ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                          : 'border-[#2b2a33]/15 bg-[#f7f1e1]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && <p className="m-0 text-xs font-bold text-[#c83f35]">{formError}</p>}

              <button
                type="submit"
                data-testid="submit-new-maker"
                className="dw-btn dw-btn-leaf py-2 px-4 text-xs"
              >
                Create Family Maker Profile
              </button>
            </form>
          )}
        </section>

        {/* Daily Craft Challenge Strip */}
        <section className="rounded-2xl border-2 border-[#c88a2e] bg-[#ffe9c4]/75 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5210]">
              Daily Craft Challenge · {todayChallenge.dateKey}
            </div>
            <div className="dw-head text-lg font-bold text-[#2b2a33]">{todayChallenge.title}</div>
            <p className="m-0 mt-0.5 text-xs text-[#5d5560]">{todayChallenge.prompt}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLaunchChallenge(todayChallenge);
              }}
              className="dw-btn dw-btn-leaf min-h-[38px] py-1.5 px-3 text-xs"
            >
              <Pic name="play" size={14} />
              <span>Start Challenge</span>
            </button>
            <button
              type="button"
              data-testid="stamp-daily-challenge"
              disabled={challengeStamped}
              onClick={() => {
                audio.playTone(659.25, 'chime', 0.25);
                onCompleteDailyChallenge(todayChallenge.dateKey);
              }}
              className={`dw-btn min-h-[38px] py-1.5 px-3 text-xs ${
                challengeStamped ? 'dw-btn-sun' : ''
              }`}
            >
              <Pic name="stamp" size={14} />
              <span>{challengeStamped ? 'Stamped Today!' : 'Stamp Complete'}</span>
            </button>
          </div>
        </section>

        {/* Stitched 16-Badge Passport Grid */}
        <section>
          <h3 className="m-0 mb-2.5 text-sm font-bold text-[#2b2a33]">
            Stitched Craft Badges ({activeProfile.earnedBadgeIds.length}/{CRAFT_BADGES.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CRAFT_BADGES.map(badge => {
              const earned = activeProfile.earnedBadgeIds.includes(badge.id);
              const progress =
                badge.criteriaKey === 'challenges'
                  ? activeProfile.completedChallengeDates.length
                  : activeProfile.stats[badge.criteriaKey] ?? 0;

              return (
                <div
                  key={badge.id}
                  data-testid={`badge-${badge.id}`}
                  className={`rounded-2xl border-2 p-3 flex flex-col justify-between transition-all ${
                    earned
                      ? 'border-[#2b2a33]/30 bg-[#fffaf0] shadow-[2px_4px_0_rgba(58,36,14,0.2)]'
                      : 'border-dashed border-[#2b2a33]/22 bg-[#f7f1e1]/60 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className="h-7 w-7 rounded-full border-2 border-dashed border-[#fffaf0] flex items-center justify-center text-[11px] font-bold text-[#fffaf0]"
                        style={{ backgroundColor: earned ? badge.color : '#b9b4c4' }}
                      >
                        {earned ? 'OK' : `${Math.min(progress, badge.targetCount)}/${badge.targetCount}`}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-[#5d5560]">
                        {earned ? 'Earned' : badge.category}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#2b2a33] leading-snug">
                      {badge.title}
                    </div>
                    <p className="m-0 mt-1 text-[11px] text-[#5d5560] leading-snug">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
