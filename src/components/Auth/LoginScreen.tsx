import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lock,
  ArrowRight,
  ShieldCheck,
  User,
  KeyRound,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Eye,
  EyeOff,
  Sun,
  Moon,
} from 'lucide-react';
import { UserSession } from '../../types';

export const LoginScreen: React.FC = () => {
  const { availableUsers, login, theme, toggleTheme } = useApp();

  const [selectedUser, setSelectedUser] = useState<UserSession>(availableUsers[0]);
  const [pinInput, setPinInput] = useState<string>('1234');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Quick PIN keyboard pad helper
  const handleDigitPress = (digit: string) => {
    if (pinInput.length < 6) {
      setPinInput((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handleUserSelect = (user: UserSession) => {
    setSelectedUser(user);
    setPinInput(user.pin); // Pre-fill with correct demo PIN for convenience
    setErrorMessage('');
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pinInput.trim()) {
      setErrorMessage('Introduce el código PIN de acceso');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    setTimeout(() => {
      const res = login(selectedUser.email, pinInput);
      setIsSubmitting(false);
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    }, 250);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0c0e12] flex flex-col justify-between selection:bg-neutral-900 selection:text-white dark:selection:bg-white dark:selection:text-neutral-950 transition-colors duration-200">
      {/* Top minimal header */}
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white flex items-center justify-center text-white dark:text-neutral-950 font-bold text-sm tracking-tighter shadow-sm">
            NX
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            NEXO
          </span>
          <span className="hidden sm:inline-block text-xs text-neutral-400 dark:text-neutral-500 font-mono-num pl-2 border-l border-neutral-200 dark:border-neutral-800">
            v2.4
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme toggle in login header */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16181d] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
            aria-label="Alternar tema claro/oscuro"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 animate-in spin-in-180 duration-200" />
            ) : (
              <Moon className="w-4 h-4 text-neutral-600 animate-in spin-in-180 duration-200" />
            )}
          </button>

          <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 font-medium bg-white dark:bg-[#16181d] px-3 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-800 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Acceso Protegido de Terminal</span>
            <span className="sm:hidden">Terminal</span>
          </div>
        </div>
      </header>

      {/* Main Login Canvas */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-[#16181d] rounded-3xl shadow-xl border border-neutral-200/90 dark:border-neutral-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Card Top Title Banner */}
          <div className="p-6 sm:p-8 pb-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Lock className="w-6 h-6 stroke-[1.75]" />
            </div>

            <h1 className="font-display text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              Ingreso de Operador
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Selecciona tu perfil de usuario e ingresa tu código PIN de terminal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 sm:px-8 pb-8 space-y-6">
            {/* Error Message callout */}
            {errorMessage && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Operator Selection List */}
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
                Selecciona Operador
              </label>
              <div className="grid grid-cols-3 gap-2">
                {availableUsers.map((u) => {
                  const isSelected = selectedUser.id === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleUserSelect(u)}
                      className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                        isSelected
                          ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-950 dark:border-white shadow-sm scale-102'
                          : 'bg-neutral-50/80 dark:bg-[#1c1f26] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                          isSelected
                            ? 'bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white'
                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                        }`}
                      >
                        {u.initials}
                      </div>
                      <div className="truncate w-full">
                        <div className="font-bold text-xs leading-tight truncate">
                          {u.name.split(' ')[0]}
                        </div>
                        <div
                          className={`text-[10px] truncate leading-tight mt-0.5 ${
                            isSelected
                              ? 'text-neutral-300 dark:text-neutral-700'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }`}
                        >
                          {u.role.split(' ')[0]}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PIN Entry Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                  Código PIN de Acceso
                </label>
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="text-[11px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPin ? 'Ocultar' : 'Ver PIN'}</span>
                </button>
              </div>

              <div className="relative">
                <KeyRound className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPin ? 'text' : 'password'}
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Introduce PIN..."
                  className="w-full pl-10 pr-4 py-2.5 text-center text-lg font-mono-num font-bold tracking-widest bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d] transition-colors"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500 mt-1.5">
                <span>PIN Demo para {selectedUser.name.split(' ')[0]}:</span>
                <span className="font-mono-num font-bold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                  {selectedUser.pin}
                </span>
              </div>
            </div>

            {/* Quick Numeric Keypad (Optimized for POS / Touchscreen) */}
            <div className="bg-neutral-50/80 dark:bg-[#1c1f26] p-3 rounded-2xl border border-neutral-200/80 dark:border-neutral-800">
              <div className="grid grid-cols-3 gap-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigitPress(digit)}
                    className="py-2.5 bg-white dark:bg-[#16181d] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 border border-neutral-200/70 dark:border-neutral-700 rounded-xl font-mono-num font-bold text-sm text-neutral-800 dark:text-neutral-200 shadow-2xs transition-all cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPinInput('')}
                  className="py-2.5 bg-white dark:bg-[#16181d] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 border border-neutral-200/70 dark:border-neutral-700 rounded-xl font-medium text-xs text-neutral-500 dark:text-neutral-400 shadow-2xs transition-all cursor-pointer"
                >
                  C
                </button>
                <button
                  type="button"
                  onClick={() => handleDigitPress('0')}
                  className="py-2.5 bg-white dark:bg-[#16181d] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 border border-neutral-200/70 dark:border-neutral-700 rounded-xl font-mono-num font-bold text-sm text-neutral-800 dark:text-neutral-200 shadow-2xs transition-all cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="py-2.5 bg-white dark:bg-[#16181d] hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-95 border border-neutral-200/70 dark:border-neutral-700 rounded-xl font-medium text-xs text-neutral-500 dark:text-neutral-400 shadow-2xs transition-all cursor-pointer"
                >
                  ⌫
                </button>
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isSubmitting || !pinInput}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 ${
                isSubmitting || !pinInput
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-600 cursor-not-allowed'
                  : 'bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 active:scale-[0.99] cursor-pointer'
              }`}
            >
              <span>{isSubmitting ? 'Verificando credenciales...' : 'Iniciar Turno en NEXO'}</span>
              <ArrowRight className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            </button>
          </form>
        </div>
      </main>

      {/* Footer info note */}
      <footer className="py-4 text-center text-xs text-neutral-400 dark:text-neutral-500 border-t border-neutral-200/60 dark:border-neutral-800 bg-white/60 dark:bg-[#16181d]/60">
        <p>NEXO POS & Inventory OS · Acceso de Operadores PYME (Simulado)</p>
      </footer>
    </div>
  );
};
