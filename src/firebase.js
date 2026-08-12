import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  setDoc,
  getDoc,
  Timestamp
} from "firebase/firestore";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL,
  deleteObject 
} from "firebase/storage";

// ✅ Import EmailJS
import emailjs from '@emailjs/browser';

// ============================================
// 🔥 FIREBASE CONFIG
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyDl5l5h3BKOlmcwCkl3SWxoV61BKWVnmuM",
  authDomain: "ai-sass-42c4a.firebaseapp.com",
  projectId: "ai-sass-42c4a",
  storageBucket: "ai-sass-42c4a.firebasestorage.app",
  messagingSenderId: "813271642656",
  appId: "1:813271642656:web:b4fbfc483fe84a83ce4245",
  measurementId: "G-4ZC9E4R8KJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// ============================================
// 📧 EMAILJS CONFIGURATION
// ============================================
emailjs.init('3iaSNRUk9_ct5F674');

const EMAILJS_SERVICE_ID = 'service_jdrq825';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID_HERE'; // Replace with your template ID

// ============================================
// 🔐 AUTHENTICATION FUNCTIONS
// ============================================

// ✅ LOGIN
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('✅ User logged in:', userCredential.user.uid);
    return userCredential.user;
  } catch (error) {
    console.error('❌ Login error:', error);
    throw error;
  }
};

// ✅ LOGOUT
export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log('✅ User logged out');
  } catch (error) {
    console.error('❌ Logout error:', error);
    throw error;
  }
};

// ✅ RESET PASSWORD
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    console.log('✅ Password reset email sent');
  } catch (error) {
    console.error('❌ Reset password error:', error);
    throw error;
  }
};

// ============================================
// 📝 GENERATE OTP
// ============================================

const generateOTP = () => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < 6; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

// ============================================
// ✅ REGISTER USER - Direct OTP (No Admin Approval)
// ============================================

export const registerUser = async (email, password, userData) => {
  try {
    // 1. Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // 2. Update display name
    await updateProfile(user, { 
      displayName: userData.name 
    });
    
    // 3. Generate OTP
    const otpCode = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 15); // 15 minutes expiry
    
    // 4. Save to Firestore
    await setDoc(doc(db, "users", user.uid), {
      name: userData.name,
      email: email,
      role: 'user',
      location: userData.location || 'Not specified',
      bio: userData.bio || 'No bio yet',
      photoURL: '',
      phone: userData.phone || '',
      company: userData.company || '',
      status: 'active', // ✅ Direct active - No approval needed
      otpCode: otpCode,
      otpExpiry: otpExpiry,
      otpVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      uid: user.uid
    });
    
    // 5. Send OTP Email
    await sendOTPEmail(userData.email, userData.name, otpCode);
    
    console.log('✅ User registered:', user.uid);
    return { user, otpCode };
  } catch (error) {
    console.error('❌ Registration error:', error);
    throw error;
  }
};

// ============================================
// 📧 SEND OTP EMAIL
// ============================================

export const sendOTPEmail = async (email, name, otpCode) => {
  try {
    const templateParams = {
      to_name: name,
      otp_code: otpCode,
      message: 'Use this OTP to verify your account. This OTP is valid for 15 minutes.'
    };

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );
    
    console.log('✅ OTP email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ OTP email error:', error);
    return false;
  }
};

// ✅ VERIFY OTP
export const verifyOTP = async (userId, otpCode) => {
  try {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('User not found');
    }
    
    const data = docSnap.data();
    
    // Check if already verified
    if (data.otpVerified) {
      throw new Error('OTP already verified');
    }
    
    // Check OTP expiry
    const otpExpiry = data.otpExpiry?.toDate?.() || new Date(data.otpExpiry);
    const now = new Date();
    
    if (data.otpCode !== otpCode) {
      throw new Error('Invalid OTP code');
    }
    
    if (now > otpExpiry) {
      throw new Error('OTP has expired. Please request a new one.');
    }
    
    // Mark as verified
    await updateDoc(docRef, {
      otpVerified: true,
      otpVerifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    console.log('✅ OTP verified for:', userId);
    return true;
  } catch (error) {
    console.error('❌ Verify OTP error:', error);
    throw error;
  }
};

// ✅ RESEND OTP
export const resendOTP = async (userId) => {
  try {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      throw new Error('User not found');
    }
    
    const userData = docSnap.data();
    
    // Generate new OTP
    const newOTP = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + 15);
    
    // Update OTP
    await updateDoc(docRef, {
      otpCode: newOTP,
      otpExpiry: otpExpiry,
      otpVerified: false,
      updatedAt: serverTimestamp()
    });
    
    // Send new OTP email
    await sendOTPEmail(userData.email, userData.name, newOTP);
    
    console.log('✅ OTP resent for:', userId);
    return newOTP;
  } catch (error) {
    console.error('❌ Resend OTP error:', error);
    throw error;
  }
};

// ✅ CHECK OTP STATUS
export const checkOTPStatus = async (userId) => {
  try {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        otpVerified: data.otpVerified || false,
        otpCode: data.otpCode,
        otpExpiry: data.otpExpiry
      };
    }
    return null;
  } catch (error) {
    console.error('❌ Check OTP error:', error);
    throw error;
  }
};

// ============================================
// 👤 USER MANAGEMENT
// ============================================

export const getUserProfile = async (uid) => {
  try {
    if (!uid) return null;
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('❌ Get user profile error:', error);
    throw error;
  }
};

export const updateUserProfile = async (uid, data) => {
  try {
    const docRef = doc(db, "users", uid);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    console.log('✅ Profile updated:', uid);
  } catch (error) {
    console.error('❌ Update user profile error:', error);
    throw error;
  }
};

export const getAllUsers = async () => {
  try {
    const q = query(
      collection(db, "users"),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  } catch (error) {
    console.error('❌ Get all users error:', error);
    throw error;
  }
};

// ============================================
// 🔔 PUSH NOTIFICATIONS
// ============================================

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  
  return false;
};

export const sendPushNotification = (title, body, icon = '/logo192.png') => {
  if (!('Notification' in window)) return false;
  
  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        body: body,
        icon: icon,
        vibrate: [200, 100, 200],
        tag: 'ai-saas-notification',
        requireInteraction: true
      });
      
      notification.onclick = function() {
        window.focus();
        this.close();
      };
      
      return true;
    } catch (error) {
      console.error('❌ Push notification error:', error);
      return false;
    }
  }
  
  return false;
};

// ============================================
// 🖼️ STORAGE OPERATIONS
// ============================================

export const uploadFile = async (path, file) => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('❌ Upload file error:', error);
    throw error;
  }
};

export const deleteFile = async (path) => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('❌ Delete file error:', error);
    throw error;
  }
};

// ============================================
// 📈 REAL-TIME LISTENERS
// ============================================

export const listenToCollection = (collectionName, callback) => {
  const q = query(collection(db, collectionName));
  return onSnapshot(q, (querySnapshot) => {
    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });
    callback(documents);
  }, (error) => {
    console.error('❌ Listen to collection error:', error);
  });
};

export const listenToDocument = (collectionName, docId, callback) => {
  const docRef = doc(db, collectionName, docId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() });
    } else {
      callback(null);
    }
  }, (error) => {
    console.error('❌ Listen to document error:', error);
  });
};

// ============================================
// 🛠️ UTILITY FUNCTIONS
// ============================================

export const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A';
  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'N/A';
  }
};

export default app;