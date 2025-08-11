import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// CONFIG FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyDw9whJbNWHSIzoVjQJ2HXg53_9WzWtiW0",
    authDomain: "sakina-mtl.firebaseapp.com",
    projectId: "sakina-mtl",
    storageBucket: "sakina-mtl.firebasestorage.app",
    messagingSenderId: "334139155404",
    appId: "1:334139155404:web:2cb9e90a6f9ce9052f7369",
    measurementId: "G-5V3ZBYXTBD"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// VARIABLES
let adminMode = false;
const ADMIN_PASSWORD = "tonmotdepasse"; // Change ici

// INITIALISATION CARTE
const map = L.map('map').setView([45.5017, -73.5673], 11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// AJOUT INCIDENT
map.on("click", (e) => {
    document.getElementById("incidentForm").style.display = "block";
    document.getElementById("incidentForm").onsubmit = async (event) => {
        event.preventDefault();
        const pseudo = document.getElementById("pseudo").value;
        const commentaire = document.getElementById("commentaire").value;

        await addDoc(collection(db, "incidents"), {
            lat: e.latlng.lat,
            lng: e.latlng.lng,
            pseudo,
            commentaire
        });

        document.getElementById("incidentForm").reset();
        document.getElementById("incidentForm").style.display = "none";
    };
});

// CHARGEMENT EN TEMPS RÉEL
onSnapshot(collection(db, "incidents"), (snapshot) => {
    snapshot.docChanges().forEach(change => {
        if (change.type === "added") {
            const data = change.doc.data();
            const marker = L.marker([data.lat, data.lng]).addTo(map);
            let popupContent = `<b>${data.pseudo}</b><br>${data.commentaire}`;
            
            if (adminMode) {
                popupContent += `<br><button onclick="deleteIncident('${change.doc.id}')">❌ Supprimer</button>`;
            }
            
            marker.bindPopup(popupContent);
        }
    });
});

// SUPPRESSION INCIDENT
window.deleteIncident = async (id) => {
    if (adminMode) {
        await deleteDoc(doc(db, "incidents", id));
        alert("Incident supprimé");
        location.reload();
    }
};

// MODE ADMIN
window.checkAdmin = () => {
    const pwd = document.getElementById("adminPassword").value;
    if (pwd === ADMIN_PASSWORD) {
        adminMode = true;
        alert("Mode admin activé !");
    } else {
        alert("Mot de passe incorrect");
    }
};
