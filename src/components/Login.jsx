import React, {useState, useEffect} from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth'
import { auth, db } from '../firebase'
import { useTranslation } from '../i18n/useTranslation'
import LanguageSwitcher from './LanguageSwitcher'

export default function Login(){
  const { t } = useTranslation()
  const [email,setEmail]=useState('')
  const [pass,setPass]=useState('')
  const [mode,setMode]=useState('login')
  const [err,setErr]=useState('')
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [resetError, setResetError] = useState('')
  
  // Clear saved credentials on mount
  useEffect(() => {
    setEmail('')
    setPass('')
  }, [])
  
  // Sign up fields
  const [firstName,setFirstName]=useState('')
  const [lastName,setLastName]=useState('')
  const [country,setCountry]=useState('')
  const [language,setLanguage]=useState('')
  const [isStudent,setIsStudent]=useState(true)
  const [primaryGoal,setPrimaryGoal]=useState('')
  const [monthlyIncome,setMonthlyIncome]=useState('')
  const [currency,setCurrency]=useState('₦')
  
  const handleForgotPassword = async () => {
    setResetError('')
    setResetSent(false)
    
    if (!auth || !auth.app) {
      setResetError('Firebase is not configured. Please configure Firebase in firebase.js')
      return
    }
    
    if (!resetEmail || !resetEmail.includes('@')) {
      setResetError('Please enter a valid email address')
      return
    }
    
    try {
      await sendPasswordResetEmail(auth, resetEmail)
      setResetSent(true)
      setResetError('')
    } catch (error) {
      setResetError(error.message || 'Failed to send reset email. Please try again.')
    }
  }
  
  const submit = async ()=>{
    setErr('')
    if (!auth || !auth.app) {
      setErr('Firebase is not configured. Please configure Firebase in firebase.js')
      return
    }
    
    if(mode==='login') {
      if(!email || !pass) {
        setErr(t('login.bothFields'))
        return
      }
      try{
        await signInWithEmailAndPassword(auth,email,pass)
      }catch(e){
        setErr(e.message)
      }
    } else {
      // Sign up validation
      if(!firstName || !lastName || !email || !pass || !country || !language || !primaryGoal) {
        setErr(t('login.fillAllFields'))
        return
      }
      if(pass.length < 6) {
        setErr(t('login.passwordLength'))
        return
      }
      try{
        const userCredential = await createUserWithEmailAndPassword(auth,email,pass)
        // Update profile with display name (first name + last name)
        const fullName = `${firstName} ${lastName}`.trim()
        await updateProfile(userCredential.user, { displayName: fullName })
        
        // Save user data to Firestore including primaryGoal
        if (db) {
          const { doc, setDoc } = await import('firebase/firestore')
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            firstName,
            lastName,
            email,
            country,
            language,
            isStudent,
            primaryGoal,
            monthlyIncome: monthlyIncome || null,
            currency,
            createdAt: new Date().toISOString()
          })
        }
        
    }catch(e){
      setErr(e.message)
    }
  }
  }
  
  return (
    <>
      {showForgotPassword && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => {
            setShowForgotPassword(false);
            setResetEmail('');
            setResetError('');
            setResetSent(false);
          }}
        >
          <div 
            style={{
              background: 'linear-gradient(180deg, rgba(15,23,42,0.98), rgba(8,16,32,0.98))',
              border: '1px solid rgba(123,97,255,0.3)',
              borderRadius: '20px',
              padding: '32px',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
              <div style={{fontSize:20,fontWeight:700,color:'#e6eef8'}}>
                {t('login.resetPassword') || 'Reset Password'}
              </div>
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetEmail('');
                  setResetError('');
                  setResetSent(false);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9aa6b2',
                  fontSize: 24,
                  cursor: 'pointer',
                  padding: 0,
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px'
                }}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            
            {resetSent ? (
              <div style={{textAlign:'center',padding:'20px 0'}}>
                <div style={{fontSize:48,marginBottom:16}}>✅</div>
                <div style={{fontSize:18,fontWeight:700,color:'#00d4ff',marginBottom:12}}>
                  {t('login.resetEmailSent') || 'Reset Email Sent!'}
                </div>
                <div style={{color:'#b8c5d1',fontSize:14,lineHeight:1.6,marginBottom:20}}>
                  {t('login.checkEmail') || 'We\'ve sent a password reset link to'} <strong style={{color:'#e6eef8'}}>{resetEmail}</strong>. {t('login.checkSpam') || 'Please check your inbox (and spam folder) and click the link to reset your password.'}
                </div>
                <button
                  className="button-primary"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetEmail('');
                    setResetSent(false);
                  }}
                  style={{width:'100%'}}
                >
                  {t('login.close') || 'Close'}
                </button>
              </div>
            ) : (
              <>
                <div style={{color:'#b8c5d1',fontSize:14,marginBottom:20,lineHeight:1.6}}>
                  {t('login.resetInstructions') || 'Enter your email address and we\'ll send you a link to reset your password.'}
                </div>
                
                <input
                  className="input"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder={t('login.email') || 'Email address'}
                  autoComplete="email"
                  style={{width:'100%',marginBottom:16}}
                  aria-label="Email address for password reset"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleForgotPassword();
                    }
                  }}
                />
                
                {resetError && (
                  <div style={{color:'#ff9aa2',fontSize:13,marginBottom:16}}>{resetError}</div>
                )}
                
                <div style={{display:'flex',gap:10}}>
                  <button
                    className="button-primary"
                    onClick={handleForgotPassword}
                    style={{flex:1}}
                    aria-label="Send password reset email"
                  >
                    {t('login.sendResetLink') || 'Send Reset Link'}
                  </button>
                  <button
                    className="input"
                    onClick={() => {
                      setShowForgotPassword(false);
                      setResetEmail('');
                      setResetError('');
                    }}
                  >
                    {t('login.cancel') || 'Cancel'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:24}}>
        <div style={{position:'absolute',top:20,right:20}}>
          <LanguageSwitcher />
        </div>
      
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:12}}>
        <img src="/logo.png" alt="aide logo" className="logo-large" />
        <div style={{textAlign:'center'}}>
          <div className="h1" style={{fontSize:32,marginBottom:6}}>{t('login.title')}</div>
          <div className="small muted" style={{fontSize:16}}>{t('login.subtitle')}</div>
        </div>
      </div>
      
      <div className="card" style={{width:mode==='signup'?480:400}}>
      
      {mode==='login' ? (
      <div style={{marginTop:12}}>
                   <input 
                     className="input" 
                     type="email"
                     value={email} 
                     onChange={e=>setEmail(e.target.value)} 
                     placeholder="Email"
                     aria-label="Email address"
                     autoComplete="off"
                     required
                   />
                   <input 
                     className="input" 
                     type="password"
                     value={pass} 
                     onChange={e=>setPass(e.target.value)} 
                     placeholder="Password"
                     aria-label="Password"
                     autoComplete="new-password"
                     style={{marginTop:8}}
                     required
                   />
        <div style={{marginTop:10}} className="row">
            <button className="button-primary" onClick={submit}>{t('login.logIn')}</button>
            <button className="input" onClick={()=>{
              setMode('signup'); 
              setErr('');
              setEmail('');
              setPass('');
            }}>{t('login.signUp')}</button>
          </div>
          <div style={{marginTop:12,textAlign:'center'}}>
            <button 
              type="button"
              onClick={() => {
                setShowForgotPassword(true);
                setResetEmail(email || '');
                setResetError('');
                setResetSent(false);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#00d4ff',
                fontSize: 13,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0
              }}
              aria-label="Forgot password"
            >
              {t('login.forgotPassword') || 'Forgot password?'}
            </button>
          </div>
          {err && <div style={{marginTop:8,color:'#ff9aa2',fontSize:13}}>{err}</div>}
        </div>
      ) : (
        <div style={{marginTop:12}}>
          <div style={{fontWeight:700,marginBottom:12,fontSize:16}}>{t('login.createAccount')}</div>
          
          <input 
            className="input" 
            value={firstName} 
            onChange={e=>setFirstName(e.target.value)} 
            placeholder={`${t('login.firstName')} *`}
          />
          
          <input 
            className="input" 
            value={lastName} 
            onChange={e=>setLastName(e.target.value)} 
            placeholder={`${t('login.lastName')} *`}
            style={{marginTop:8}} 
          />
          
          <input 
            className="input" 
            type="email"
            value={email} 
            onChange={e=>setEmail(e.target.value)} 
            placeholder={`${t('login.email')} *`}
            autoComplete="off"
            style={{marginTop:8}} 
          />
          
          <input 
            className="input" 
            type="password"
            value={pass} 
            onChange={e=>setPass(e.target.value)} 
            placeholder={`${t('login.passwordMin')} *`}
            autoComplete="new-password"
            style={{marginTop:8}} 
          />
          
          <div style={{marginTop:12}}>
            <div className="small muted" style={{marginBottom:6}}>{t('login.country')} *</div>
            <select 
              className="input" 
              value={country} 
              onChange={e=>setCountry(e.target.value)}
              required
            >
              <option value="">{t('login.selectCountry')}</option>
              <optgroup label="Africa">
                <option value="NG">Nigeria</option>
                <option value="KE">Kenya</option>
                <option value="GH">Ghana</option>
                <option value="ZA">South Africa</option>
                <option value="EG">Egypt</option>
                <option value="ET">Ethiopia</option>
                <option value="TZ">Tanzania</option>
                <option value="UG">Uganda</option>
                <option value="AO">Angola</option>
                <option value="DZ">Algeria</option>
                <option value="SD">Sudan</option>
                <option value="MA">Morocco</option>
                <option value="MZ">Mozambique</option>
                <option value="MG">Madagascar</option>
                <option value="CM">Cameroon</option>
                <option value="CI">Côte d'Ivoire</option>
                <option value="NE">Niger</option>
                <option value="BF">Burkina Faso</option>
                <option value="ML">Mali</option>
                <option value="MW">Malawi</option>
                <option value="ZM">Zambia</option>
                <option value="SN">Senegal</option>
                <option value="TD">Chad</option>
                <option value="SO">Somalia</option>
                <option value="ZW">Zimbabwe</option>
                <option value="GN">Guinea</option>
                <option value="RW">Rwanda</option>
                <option value="BJ">Benin</option>
                <option value="TN">Tunisia</option>
                <option value="BI">Burundi</option>
                <option value="SS">South Sudan</option>
                <option value="TG">Togo</option>
                <option value="SL">Sierra Leone</option>
                <option value="LY">Libya</option>
                <option value="LR">Liberia</option>
                <option value="MR">Mauritania</option>
                <option value="ER">Eritrea</option>
                <option value="GM">Gambia</option>
                <option value="BW">Botswana</option>
                <option value="GA">Gabon</option>
                <option value="NA">Namibia</option>
                <option value="GW">Guinea-Bissau</option>
                <option value="MU">Mauritius</option>
                <option value="LS">Lesotho</option>
                <option value="GQ">Equatorial Guinea</option>
                <option value="DJ">Djibouti</option>
                <option value="RE">Réunion</option>
                <option value="KM">Comoros</option>
                <option value="CV">Cape Verde</option>
                <option value="ST">São Tomé and Príncipe</option>
                <option value="SC">Seychelles</option>
              </optgroup>
              <optgroup label="Other Regions">
                <option value="US">United States</option>
                <option value="GB">United Kingdom</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
                <option value="IN">India</option>
                <option value="CN">China</option>
                <option value="BR">Brazil</option>
                <option value="MX">Mexico</option>
                <option value="FR">France</option>
                <option value="DE">Germany</option>
                <option value="IT">Italy</option>
                <option value="ES">Spain</option>
                <option value="NL">Netherlands</option>
                <option value="BE">Belgium</option>
                <option value="PT">Portugal</option>
                <option value="GR">Greece</option>
                <option value="TR">Turkey</option>
                <option value="SA">Saudi Arabia</option>
                <option value="AE">United Arab Emirates</option>
                <option value="JP">Japan</option>
                <option value="KR">South Korea</option>
                <option value="SG">Singapore</option>
                <option value="MY">Malaysia</option>
                <option value="TH">Thailand</option>
                <option value="PH">Philippines</option>
                <option value="ID">Indonesia</option>
                <option value="VN">Vietnam</option>
                <option value="NZ">New Zealand</option>
                <option value="AR">Argentina</option>
                <option value="CL">Chile</option>
                <option value="CO">Colombia</option>
                <option value="PE">Peru</option>
                <option value="VE">Venezuela</option>
                <option value="PL">Poland</option>
                <option value="RO">Romania</option>
                <option value="CZ">Czech Republic</option>
                <option value="HU">Hungary</option>
                <option value="SE">Sweden</option>
                <option value="NO">Norway</option>
                <option value="DK">Denmark</option>
                <option value="FI">Finland</option>
                <option value="IE">Ireland</option>
                <option value="CH">Switzerland</option>
                <option value="AT">Austria</option>
                <option value="IL">Israel</option>
                <option value="Other">Other</option>
              </optgroup>
            </select>
          </div>
          
          <div style={{marginTop:12}}>
            <div className="small muted" style={{marginBottom:6}}>{t('login.language')} *</div>
            <select 
              className="input" 
              value={language} 
              onChange={e=>setLanguage(e.target.value)}
              required
            >
              <option value="">{t('login.selectLanguage')}</option>
              <optgroup label="Most Common">
                <option value="en">English</option>
                <option value="fr">French (Français)</option>
                <option value="sw">Swahili (Kiswahili)</option>
                <option value="ar">Arabic (العربية)</option>
                <option value="pt">Portuguese (Português)</option>
                <option value="es">Spanish (Español)</option>
              </optgroup>
              <optgroup label="African Languages">
                <option value="yo">Yoruba</option>
                <option value="ig">Igbo</option>
                <option value="ha">Hausa</option>
                <option value="zu">Zulu (isiZulu)</option>
                <option value="xh">Xhosa (isiXhosa)</option>
                <option value="af">Afrikaans</option>
                <option value="am">Amharic (አማርኛ)</option>
                <option value="so">Somali (Soomaali)</option>
                <option value="rw">Kinyarwanda</option>
                <option value="mg">Malagasy</option>
                <option value="ny">Chichewa</option>
                <option value="ak">Akan</option>
                <option value="ff">Fulfulde</option>
                <option value="wo">Wolof</option>
                <option value="ti">Tigrinya (ትግርኛ)</option>
                <option value="om">Oromo</option>
                <option value="tn">Setswana</option>
                <option value="st">Sesotho</option>
                <option value="ve">Tshivenda</option>
                <option value="ts">Tsonga</option>
                <option value="ss">Swati</option>
                <option value="nr">Ndebele</option>
              </optgroup>
              <optgroup label="Other Languages">
                <option value="de">German (Deutsch)</option>
                <option value="it">Italian (Italiano)</option>
                <option value="nl">Dutch (Nederlands)</option>
                <option value="zh">Chinese (中文)</option>
                <option value="ja">Japanese (日本語)</option>
                <option value="ko">Korean (한국어)</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="tr">Turkish (Türkçe)</option>
                <option value="ru">Russian (Русский)</option>
                <option value="pl">Polish (Polski)</option>
                <option value="th">Thai (ไทย)</option>
                <option value="vi">Vietnamese (Tiếng Việt)</option>
                <option value="id">Indonesian (Bahasa Indonesia)</option>
                <option value="ms">Malay (Bahasa Melayu)</option>
                <option value="tl">Tagalog</option>
                <option value="he">Hebrew (עברית)</option>
                <option value="uk">Ukrainian (Українська)</option>
                <option value="cs">Czech (Čeština)</option>
                <option value="ro">Romanian (Română)</option>
                <option value="hu">Hungarian (Magyar)</option>
                <option value="sv">Swedish (Svenska)</option>
                <option value="no">Norwegian (Norsk)</option>
                <option value="da">Danish (Dansk)</option>
                <option value="fi">Finnish (Suomi)</option>
                <option value="el">Greek (Ελληνικά)</option>
                <option value="bg">Bulgarian (Български)</option>
                <option value="hr">Croatian (Hrvatski)</option>
                <option value="sr">Serbian (Српски)</option>
                <option value="sk">Slovak (Slovenčina)</option>
                <option value="sl">Slovenian (Slovenščina)</option>
                <option value="et">Estonian (Eesti)</option>
                <option value="lv">Latvian (Latviešu)</option>
                <option value="lt">Lithuanian (Lietuvių)</option>
                <option value="mt">Maltese (Malti)</option>
                <option value="ga">Irish (Gaeilge)</option>
                <option value="cy">Welsh (Cymraeg)</option>
                <option value="is">Icelandic (Íslenska)</option>
                <option value="mk">Macedonian (Македонски)</option>
                <option value="sq">Albanian (Shqip)</option>
                <option value="bs">Bosnian (Bosanski)</option>
                <option value="ca">Catalan (Català)</option>
                <option value="eu">Basque (Euskara)</option>
                <option value="gl">Galician (Galego)</option>
                <option value="Other">Other</option>
              </optgroup>
            </select>
          </div>
          
          <div style={{marginTop:12}}>
            <div className="small muted" style={{marginBottom:6}}>{t('login.isStudent')}</div>
            <div className="row">
              <button 
                className={isStudent ? "button-primary" : "input"} 
                onClick={()=>setIsStudent(true)}
                style={{flex:1}}
              >
                {t('login.yes')}
              </button>
              <button 
                className={!isStudent ? "button-primary" : "input"} 
                onClick={()=>setIsStudent(false)}
                style={{flex:1}}
              >
                {t('login.no')}
              </button>
            </div>
          </div>
          
          <div style={{marginTop:12}}>
            <div className="small muted" style={{marginBottom:6}}>{t('login.primaryGoal')} *</div>
            <select 
              className="input" 
              value={primaryGoal} 
              onChange={e=>setPrimaryGoal(e.target.value)}
              required
            >
              <option value="">{t('login.selectGoal')}</option>
              <option value="emergency">{t('login.goal.emergency')}</option>
              <option value="education">{t('login.goal.education')}</option>
              <option value="device">{t('login.goal.device')}</option>
              <option value="travel">{t('login.goal.travel')}</option>
              <option value="business">{t('login.goal.business')}</option>
              <option value="other">{t('login.goal.other')}</option>
            </select>
          </div>
          
          <div style={{marginTop:12}}>
            <div className="small muted" style={{marginBottom:6}}>{t('login.monthlyIncome')}</div>
            <div style={{display:'flex',gap:8}}>
              <select 
                className="input" 
                value={currency} 
                onChange={e=>setCurrency(e.target.value)}
                style={{width:70,flexShrink:0}}
              >
                <option value="₦">₦</option>
                <option value="$">$</option>
                <option value="€">€</option>
                <option value="£">£</option>
              </select>
              <input 
                className="input" 
                type="number"
                value={monthlyIncome} 
                onChange={e=>setMonthlyIncome(e.target.value)} 
                placeholder={t('login.amount')}
                style={{flex:1}}
              />
            </div>
          </div>
          
          <div style={{marginTop:16}} className="row">
            <button className="button-primary" onClick={submit} style={{flex:1}}>{t('login.createAccount')}</button>
            <button className="input" onClick={()=>{
              setMode('login'); 
              setErr(''); 
              setFirstName(''); 
              setLastName(''); 
              setEmail(''); 
              setPass(''); 
              setCountry(''); 
              setLanguage(''); 
              setPrimaryGoal(''); 
              setMonthlyIncome('');
            }}>
              {t('login.haveAccount')}
            </button>
          </div>
          {err && <div style={{marginTop:8,color:'#ff9aa2',fontSize:13}}>{err}</div>}
        </div>
      )}
      
      {mode==='login' && (
        <div style={{marginTop:16}} className="small-muted">{t('login.newToAide')}</div>
      )}
      </div>
    </div>
    </>
  )
}
