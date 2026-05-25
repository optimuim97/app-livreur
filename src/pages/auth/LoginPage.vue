<!-- src/pages/auth/LoginPage.vue -->
<template>
  <ion-page class="login-page">
    <ion-content :fullscreen="true" class="login-content">

      <div class="login-container">

        <!-- Brand -->
        <div class="login-brand">
          <div class="brand-icon">🚚</div>
          <h1 class="brand-name">Livreur</h1>
          <p class="brand-tag">Portail livreur Rosa Beauty</p>
        </div>

        <!-- Card -->
        <div class="login-card">
          <h2 class="form-title">Connexion</h2>
          <p class="form-sub">Entrez vos identifiants pour accéder à vos missions du jour</p>

          <form @submit.prevent="handleLogin" class="form">

            <!-- Identifier -->
            <div class="field">
              <label class="field__label">Email ou téléphone</label>
              <div class="field__input-wrap" :class="{ focus: focusId, error: !!authStore.error }">
                <ion-icon :icon="personOutline" class="field__icon" />
                <input
                  v-model="identifier"
                  type="text"
                  inputmode="email"
                  autocomplete="username"
                  placeholder="email@exemple.com ou 07XXXXXXXX"
                  class="field__input"
                  @focus="focusId = true"
                  @blur="focusId = false"
                />
              </div>
            </div>

            <!-- Password -->
            <div class="field">
              <label class="field__label">Mot de passe</label>
              <div class="field__input-wrap" :class="{ focus: focusPwd, error: !!authStore.error }">
                <ion-icon :icon="lockClosedOutline" class="field__icon" />
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="••••••••"
                  class="field__input"
                  @focus="focusPwd = true"
                  @blur="focusPwd = false"
                />
                <button type="button" class="field__toggle" @click="showPassword = !showPassword" tabindex="-1">
                  <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline" />
                </button>
              </div>
            </div>

            <!-- Error -->
            <div v-if="authStore.error" class="error-banner">
              <ion-icon :icon="alertCircleOutline" />
              {{ authStore.error }}
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="btn-submit"
              :disabled="!isValid || authStore.isLoading"
            >
              <ion-spinner v-if="authStore.isLoading" name="crescent" class="submit-spinner" />
              <span v-else>Se connecter</span>
            </button>

          </form>

          <p class="login-footer">Rosa Beauty © {{ new Date().getFullYear() }}</p>
        </div>

      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonContent, IonIcon, IonSpinner } from '@ionic/vue'
import {
  personOutline, lockClosedOutline, eyeOutline, eyeOffOutline, alertCircleOutline,
} from 'ionicons/icons'
import { useAuthStore } from '@/stores/auth.store'

const router    = useRouter()
const authStore = useAuthStore()

const identifier   = ref('')
const password     = ref('')
const showPassword = ref(false)
const focusId      = ref(false)
const focusPwd     = ref(false)

const isValid = computed(() => identifier.value.trim().length > 0 && password.value.length > 0)

const handleLogin = async () => {
  if (!isValid.value) return
  authStore.clearError()
  const ok = await authStore.login({ identifier: identifier.value.trim(), password: password.value })
  if (ok) router.replace('/deliveries')
}
</script>

<style scoped>
.login-page { --background: #f8fafc; }
.login-content { --background: #f8fafc; }

.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 32px 20px;
}

/* ── Brand ── */
.login-brand {
  text-align: center;
  margin-bottom: 36px;
}

.brand-icon {
  font-size: 3rem;
  margin-bottom: 10px;
}

.brand-name {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 4px;
  letter-spacing: -.03em;
}

.brand-tag {
  font-size: 0.85rem;
  color: #94a3b8;
  margin: 0;
  font-weight: 400;
}

/* ── Card ── */
.login-card {
  background: #fff;
  border-radius: 20px;
  padding: 32px 24px 36px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 1px 3px rgba(0,0,0,.04), 0 8px 32px rgba(0,0,0,.06);
}

.form-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
}

.form-sub {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0 0 28px;
  line-height: 1.5;
}

/* ── Fields ── */
.form { display: flex; flex-direction: column; gap: 18px; }

.field { display: flex; flex-direction: column; gap: 6px; }

.field__label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  letter-spacing: 0.01em;
}

.field__input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  transition: border-color .2s, box-shadow .2s, background .2s;
}

.field__input-wrap.focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99,102,241,.12);
  background: #fff;
}

.field__input-wrap.error {
  border-color: #f43f5e;
  box-shadow: 0 0 0 3px rgba(244,63,94,.1);
}

.field__icon {
  font-size: 1.1rem;
  color: #94a3b8;
  flex-shrink: 0;
  transition: color .2s;
}

.field__input-wrap.focus .field__icon {
  color: #6366f1;
}

.field__input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 0.9375rem;
  color: #0f172a;
  padding: 14px 0;
  outline: none;
  min-width: 0;
}

.field__input::placeholder { color: #cbd5e1; }

.field__toggle {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #94a3b8;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  transition: color .2s;
}

.field__toggle:hover { color: #64748b; }

/* ── Error ── */
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fef2f2;
  color: #e11d48;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 0.85rem;
  font-weight: 500;
  border: 1px solid #fecaca;
}

/* ── Submit ── */
.btn-submit {
  width: 100%;
  padding: 15px;
  background: #6366f1;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
  box-shadow: 0 4px 14px rgba(99,102,241,.35);
  transition: opacity .2s, transform .15s, box-shadow .2s, background .2s;
}

.btn-submit:hover:not(:disabled) {
  background: #4f46e5;
  box-shadow: 0 6px 20px rgba(99,102,241,.4);
}

.btn-submit:active:not(:disabled) { transform: scale(.98); }

.btn-submit:disabled { opacity: .45; cursor: not-allowed; box-shadow: none; }

.submit-spinner { --color: #fff; width: 20px; height: 20px; }

.login-footer {
  text-align: center;
  font-size: 0.75rem;
  color: #cbd5e1;
  margin-top: 28px;
}
</style>