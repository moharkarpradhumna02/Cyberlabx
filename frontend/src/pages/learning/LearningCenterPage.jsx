import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, ChevronDown, ChevronUp, CheckCircle2, Trophy, Circle } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import useAuthStore from '../../store/authStore'

const MODULES = [
  {
    id: 'mod-1',
    title: 'How Passwords Are Stored',
    difficulty: 'Beginner',
    time: '5 min',
    content: `When you create an account, your password should never be stored in plain text. Modern systems store a one-way cryptographic hash of the password. When you log in, the system hashes your input and compares it to the stored hash.\n\nSecurity best practices dictate that password storage must use slow, salted hashing algorithms such as bcrypt, scrypt, or Argon2id. A salt is a random value prepended or appended to the password before hashing, ensuring that two users with the same password have different stored hashes.`,
    quiz: [
      { q: 'What should a system store instead of a plain-text password?', options: ['A hash of the password', 'The password encrypted with AES', 'A base64-encoded version', 'Nothing'], answer: 0 },
      { q: 'What is a "salt" in password hashing?', options: ['A flavor additive', 'A random value added before hashing', 'A type of encryption key', 'A compression algorithm'], answer: 1 },
      { q: 'Which of these is recommended for password storage?', options: ['MD5', 'SHA-256 without salt', 'Argon2id', 'Base64'], answer: 2 },
    ],
  },
  {
    id: 'mod-2',
    title: 'How Hashing Works',
    difficulty: 'Beginner',
    time: '7 min',
    content: `A cryptographic hash function takes an input of any size and produces a fixed-size output (digest) that appears random. Good hash functions are deterministic (same input → same output), fast to compute, pre-image resistant (you cannot reverse the hash), and exhibit the avalanche effect (a 1-bit input change flips ~50% of output bits).\n\nSHA-256 produces a 256-bit output. It is used in TLS, digital signatures, and blockchain. However, its speed makes it unsuitable for direct password storage, where algorithms like Argon2id are preferred because they are intentionally slow.`,
    quiz: [
      { q: 'What is the avalanche effect?', options: ['Hashing is slow', 'A small input change produces a drastically different hash', 'Hashes can collide', 'Encryption requires a key'], answer: 1 },
      { q: 'SHA-256 output size is:', options: ['128 bits', '512 bits', '256 bits', '64 bytes'], answer: 2 },
      { q: 'Why is SHA-256 not ideal for passwords?', options: ['It is too secure', 'It is too slow', 'It is too fast', 'It requires a key'], answer: 2 },
    ],
  },
  {
    id: 'mod-3',
    title: 'Brute-Force Attacks Explained',
    difficulty: 'Intermediate',
    time: '8 min',
    content: `A brute-force attack systematically checks every possible combination of characters until the correct password is found. The time required depends on the search space: charset_size^password_length.\n\nFor a 6-character lowercase password: 26^6 = ~300 million combinations. With a modern GPU testing 10 billion hashes/second, this falls in under a second. A 16-character password from the full ASCII set has a search space of ~95^16, which would take longer than the age of the universe at that rate.\n\nKey defenses: long passwords, slow hash functions, account lockout, and rate limiting.`,
    quiz: [
      { q: 'Brute-force attack tries:', options: ['Only dictionary words', 'All possible combinations', 'Social engineering', 'Network sniffing'], answer: 1 },
      { q: 'What exponentially increases search space?', options: ['Longer username', 'Longer password length', 'Stronger encryption', 'Two-factor auth'], answer: 1 },
      { q: 'Which defense limits brute-force attempts?', options: ['Using MD5', 'Account lockout / rate limiting', 'Short passwords', 'Plain-text storage'], answer: 1 },
    ],
  },
  {
    id: 'mod-4',
    title: 'Dictionary Attacks Explained',
    difficulty: 'Intermediate',
    time: '6 min',
    content: `Dictionary attacks use pre-compiled lists (wordlists) of common passwords and phrases. Tools like Hashcat and John the Ripper include wordlists with millions of entries. Even passwords using simple substitutions like "p@ssw0rd" are covered by rule-based mutation lists.\n\nAttackers also use credential stuffing — reusing leaked username/password pairs from data breaches on other sites. Haveibeenpwned.com tracks billions of breached credentials.\n\nDefense: use unique, randomly generated passwords and a password manager.`,
    quiz: [
      { q: 'Dictionary attacks use:', options: ['Brute-force', 'Network scanning', 'Wordlists of common passwords', 'Rainbow tables only'], answer: 2 },
      { q: '"Credential stuffing" means:', options: ['Adding salts to hashes', 'Reusing leaked credentials elsewhere', 'Brute-forcing with a dictionary', 'SQL injection'], answer: 1 },
      { q: 'Best defense against dictionary attacks:', options: ['8-character password', 'Unique random passwords per site', 'Using your pet\'s name', 'Single account for all sites'], answer: 1 },
    ],
  },
  {
    id: 'mod-5',
    title: 'Password Entropy',
    difficulty: 'Intermediate',
    time: '8 min',
    content: `Entropy measures unpredictability. For passwords, it is calculated as H = log₂(N^L) where N is the charset size and L is the password length. A charset of 95 printable ASCII characters with length 16 gives 95^16 combinations → ~105 bits of entropy.\n\nEntropy guidelines: <28 bits = trivial, 28–35 = weak, 36–59 = reasonable, 60–127 = strong, ≥128 = very strong.\n\nPassphrases (e.g., "correct horse battery staple") achieve high entropy while remaining memorable, because each word is chosen randomly from a large dictionary.`,
    quiz: [
      { q: 'Password entropy formula is:', options: ['N * L', 'log₂(N^L)', 'N^L / 2', 'L * log(N)'], answer: 1 },
      { q: 'Adding 1 character to a password:', options: ['Has no effect', 'Linearly increases combinations', 'Multiplies combinations by charset size', 'Doubles entropy'], answer: 2 },
      { q: 'A passphrase like "correct horse battery staple" is strong because:', options: ['It is long and memorably random', 'It uses special characters', 'It is short', 'It uses numbers'], answer: 0 },
    ],
  },
  {
    id: 'mod-6',
    title: 'Why MFA Matters',
    difficulty: 'Beginner',
    time: '5 min',
    content: `Multi-Factor Authentication (MFA) requires at least two of: something you know (password), something you have (phone/hardware key), something you are (biometric). Even if an attacker obtains your password, they cannot access your account without the second factor.\n\nTOTP (Time-based One-Time Passwords) in apps like Google Authenticator generate 6-digit codes that expire every 30 seconds. FIDO2/WebAuthn hardware keys (YubiKey) are the strongest form — phishing-resistant because the credential is bound to the site's domain.\n\nSMS-based 2FA is better than nothing but vulnerable to SIM-swapping attacks.`,
    quiz: [
      { q: 'MFA stands for:', options: ['Multi-Function Access', 'Multi-Factor Authentication', 'Main File Archive', 'Managed Firewall Access'], answer: 1 },
      { q: 'Which MFA method is phishing-resistant?', options: ['SMS codes', 'Email codes', 'FIDO2 hardware key', 'Security questions'], answer: 2 },
      { q: 'SMS-based 2FA is vulnerable to:', options: ['Brute force', 'SIM-swapping', 'SQL injection', 'XSS'], answer: 1 },
    ],
  },
  {
    id: 'mod-7',
    title: 'USB Device Security',
    difficulty: 'Advanced',
    time: '10 min',
    content: `USB devices can carry significant security risks. BadUSB attacks exploit the fact that USB firmware can be reprogrammed to impersonate other device types. A USB drive can present itself as a keyboard and type malicious commands automatically when plugged in.\n\nO.MG cables look identical to normal charging cables but contain a hidden microcontroller that can execute payloads over Wi-Fi.\n\nBest practices: never use unknown USB devices, use USB data blockers (charge-only adapters), disable USB ports via policy in high-security environments, and use endpoint protection that monitors USB connections. The WebUSB API requires explicit user permission via a browser dialog, reducing attack surface in web contexts.`,
    quiz: [
      { q: 'BadUSB attacks work by:', options: ['Injecting malware via email', 'Reprogramming USB firmware to impersonate other devices', 'Network scanning', 'SQL injection'], answer: 1 },
      { q: 'An O.MG cable is:', options: ['A USB hub', 'A malicious cable with hidden microcontroller', 'A data blocker', 'A type of encryption'], answer: 1 },
      { q: 'Best practice for unknown USB devices:', options: ['Plug them in to scan for files', 'Never use them', 'Use on a secondary device', 'Format and use'], answer: 1 },
    ],
  },
  {
    id: 'mod-8',
    title: 'Securing Personal Accounts',
    difficulty: 'Beginner',
    time: '6 min',
    content: `A layered security approach for personal accounts:\n\n1. Use a reputable password manager (Bitwarden, 1Password) to generate and store unique passwords for every account.\n2. Enable MFA — prefer authenticator apps or hardware keys over SMS.\n3. Regularly check haveibeenpwned.com to see if your email/passwords appear in known breaches.\n4. Enable login notifications so you are alerted to new device sign-ins.\n5. Review connected apps and revoke unused OAuth permissions.\n6. Keep devices and software updated — most exploits target known, unpatched vulnerabilities.\n7. Use a separate email address for high-value accounts (banking, email provider) to reduce phishing exposure.`,
    quiz: [
      { q: 'Best way to manage unique passwords:', options: ['Use the same strong password everywhere', 'Use a password manager', 'Write them in a notebook', 'Use your browser saved passwords only'], answer: 1 },
      { q: 'haveibeenpwned.com helps you:', options: ['Generate passwords', 'Check if your email was in a breach', 'Enable MFA', 'Encrypt files'], answer: 1 },
      { q: 'Why use a unique email for banking?', options: ['Faster transactions', 'Reduces phishing exposure', 'Better interest rates', 'Required by law'], answer: 1 },
    ],
  },
]

function DifficultyBadge({ level }) {
  const colors = { Beginner: 'bg-primary/10 text-primary', Intermediate: 'bg-secondary/10 text-secondary', Advanced: 'bg-orange-500/10 text-orange-400' }
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[level] || 'bg-white/10 text-muted'}`}>{level}</span>
}

function QuizBlock({ questions, onComplete, completed }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = submitted ? questions.filter((q, i) => answers[i] === q.answer).length : 0

  const submit = () => {
    if (Object.keys(answers).length < questions.length) return
    setSubmitted(true)
    if (!completed) onComplete(Math.round((score / questions.length) * 100))
  }

  if (submitted) {
    return (
      <div className={`p-4 rounded-xl border text-center ${score === questions.length ? 'bg-primary/10 border-primary/20 text-primary' : score >= 2 ? 'bg-secondary/10 border-secondary/20 text-secondary' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
        <Trophy className="w-6 h-6 mx-auto mb-2" />
        <p className="font-semibold">{score}/{questions.length} correct</p>
        {score < questions.length && <p className="text-xs mt-1 opacity-70">Review the module content and try again!</p>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => (
        <div key={qi} className="space-y-2">
          <p className="text-sm font-medium text-white">{qi + 1}. {q.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                className={`text-left px-3 py-2 rounded-lg text-sm border transition-all ${
                  answers[qi] === oi ? 'bg-primary/10 border-primary/30 text-white' : 'bg-white/3 border-white/8 text-muted hover:border-white/20 hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={submit}
        disabled={Object.keys(answers).length < questions.length}
        className="btn-primary disabled:opacity-50"
      >
        Submit Quiz
      </button>
    </div>
  )
}

export default function LearningCenterPage() {
  const { session } = useAuthStore()
  const [expanded, setExpanded] = useState(null)
  const [progress, setProgress] = useState({})
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

  useEffect(() => {
    // Load progress from backend
    async function loadProgress() {
      if (!session) return
      try {
        const res = await fetch(`${apiBase}/api/scans`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        })
        // We use scans as a proxy if no dedicated endpoint is available
        // Progress is managed locally for now
      } catch {}
    }
    loadProgress()
  }, [session])

  const handleComplete = async (moduleId, quizScore) => {
    setProgress((p) => ({ ...p, [moduleId]: { completion: 100, quizScore } }))
    // Save to backend
    if (session) {
      try {
        await fetch(`${apiBase}/api/reports`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            category: `learning-${moduleId}`,
            security_score: quizScore,
            findings: [],
            recommendations: [],
          }),
        })
      } catch {}
    }
  }

  const completedCount = Object.values(progress).filter((p) => p.completion === 100).length
  const overallPct = Math.round((completedCount / MODULES.length) * 100)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Learning Center</h2>
        <p className="text-muted text-sm mt-1">8 curated cybersecurity modules with quizzes</p>
      </div>

      {/* Overall progress */}
      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-semibold text-white">Overall Completion</p>
            <p className="text-muted text-sm">{completedCount} of {MODULES.length} modules completed</p>
          </div>
          <span className="text-3xl font-bold text-primary">{overallPct}%</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </GlassCard>

      {/* Modules */}
      <div className="space-y-3">
        {MODULES.map((mod) => {
          const done = progress[mod.id]?.completion === 100
          const isOpen = expanded === mod.id

          return (
            <div key={mod.id} className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              {/* Header */}
              <button
                className="w-full flex items-center gap-4 p-5 hover:bg-white/3 transition-colors"
                onClick={() => setExpanded(isOpen ? null : mod.id)}
              >
                <div className={`p-2 rounded-xl shrink-0 ${done ? 'bg-primary/10 border border-primary/20' : 'bg-white/5 border border-white/10'}`}>
                  {done ? <CheckCircle2 className="w-5 h-5 text-primary" /> : <Circle className="w-5 h-5 text-muted" />}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{mod.title}</span>
                    <DifficultyBadge level={mod.difficulty} />
                    <span className="text-xs text-muted">{mod.time}</span>
                  </div>
                  {done && <p className="text-xs text-primary mt-0.5">Completed · Quiz: {progress[mod.id]?.quizScore}%</p>}
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-muted shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted shrink-0" />}
              </button>

              {/* Body */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 space-y-5 border-t border-white/8 pt-4">
                      {/* Content */}
                      <div className="space-y-3">
                        {mod.content.split('\n\n').map((para, i) => (
                          <p key={i} className="text-sm text-white/75 leading-relaxed">{para}</p>
                        ))}
                      </div>
                      {/* Quiz */}
                      <div className="border-t border-white/8 pt-4">
                        <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-secondary" />
                          Module Quiz
                        </h4>
                        <QuizBlock
                          questions={mod.quiz}
                          completed={done}
                          onComplete={(score) => handleComplete(mod.id, score)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
