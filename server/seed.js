/**
 * ============================================
 * Script de Seed (Données initiales)
 * ============================================
 * 
 * Ce script crée les données de base nécessaires
 * pour démarrer l'application:
 * - Un compte admin par défaut
 * - Les spécialités médicales
 * - Quelques médecins de démonstration
 * 
 * Exécuter avec: npm run seed
 * 
 * ATTENTION: Ce script supprime les données existantes
 * avant de recréer les données de base.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Speciality = require('./models/Speciality');

// ============================================
// Données des spécialités
// ============================================
const specialitiesData = [
  { name: 'Cardiologie', iconClass: 'fa-heart-pulse', description: 'Maladies du cœur et des vaisseaux' },
  { name: 'Dermatologie', iconClass: 'fa-hand-dots', description: 'Maladies de la peau' },
  { name: 'Diététique et Nutrition', iconClass: 'fa-apple-whole', description: 'Alimentation et nutrition' },
  { name: 'Endocrinologie', iconClass: 'fa-dna', description: 'Maladies hormonales' },
  { name: 'Gastro-entérologie', iconClass: 'fa-notes-medical', description: 'Maladies digestives' },
  { name: 'Gériatrie', iconClass: 'fa-person-walking-with-cane', description: 'Médecine des personnes âgées' },
  { name: 'Neurologie', iconClass: 'fa-brain', description: 'Maladies du système nerveux' },
  { name: 'Pédiatrie', iconClass: 'fa-child', description: 'Médecine des enfants' },
  { name: 'Dentiste', iconClass: 'fa-tooth', description: 'Soins dentaires' },
  { name: 'ORL', iconClass: 'fa-head-side-mask', description: 'Oreille, nez et gorge' },
  { name: 'Ophtalmologie', iconClass: 'fa-eye', description: 'Maladies des yeux' },
  { name: 'Pneumologie', iconClass: 'fa-lungs', description: 'Maladies respiratoires' },
  { name: 'Gynécologie', iconClass: 'fa-venus', description: 'Santé de la femme' },
  { name: 'Rhumatologie', iconClass: 'fa-bone', description: 'Maladies des articulations' },
  { name: 'Analyse médicale', iconClass: 'fa-syringe', description: 'Analyses et laboratoire' },
  { name: 'Médecine Générale', iconClass: 'fa-user-doctor', description: 'Médecine générale et familiale' }
];

// ============================================
// Fonction principale de seeding
// ============================================
const seedDB = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // --- 1. Créer les spécialités ---
    console.log('🌱 Création des spécialités...');
    await Speciality.deleteMany({});
    const specialities = await Speciality.insertMany(specialitiesData);
    console.log(`   ✅ ${specialities.length} spécialités créées`);

    // --- 2. Créer le compte admin ---
    console.log('🌱 Création du compte admin...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@clinique.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    await User.deleteMany({ role: 'admin' });
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'Clinique',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      phone: '24446904'
    });
    console.log(`   ✅ Admin créé: ${admin.email}`);

    // --- 3. Créer des médecins de démonstration ---
    console.log('🌱 Création des médecins de démonstration...');

    // Supprimer les médecins de démonstration existants
    await User.deleteMany({ role: 'doctor' });
    await Doctor.deleteMany({});

    const firstNamesM = ['Ahmed', 'Youssef', 'Mehdi', 'Omar', 'Ali', 'Hassan', 'Zied', 'Karim', 'Sami', 'Tarek', 'Amine', 'Nizar', 'Ibrahim', 'Fares', 'Wassim', 'Marouane'];
    const firstNamesF = ['Amina', 'Mariem', 'Nour', 'Salma', 'Asma', 'Ines', 'Rim', 'Fatma', 'Safa', 'Hela', 'Leila', 'Aida', 'Sonia', 'Rania', 'Amel', 'Mouna'];
    const lastNames = ['Ben Ali', 'Trabelsi', 'Gharbi', 'Mansouri', 'Khmiri', 'Jelassi', 'Ayari', 'Mathlouthi', 'Bouazizi', 'Dridi', 'Kallel', 'Feki', 'Sellami', 'Abid', 'Kacem', 'Mejri'];

    const createdDoctorsMails = [];

    for (let i = 0; i < specialitiesData.length; i++) {
      const spec = specialities.find(s => s.name === specialitiesData[i].name);
      
      // Médecin Homme
      const d1FirstName = firstNamesM[i % firstNamesM.length];
      const d1LastName = lastNames[(i * 3) % lastNames.length];
      const email1 = `dr.${d1FirstName.toLowerCase()}.${d1LastName.replace(/\\s/g, '').toLowerCase()}@clinique.com`;
      createdDoctorsMails.push(email1);
      
      const user1 = await User.create({
        firstName: d1FirstName,
        lastName: d1LastName,
        email: email1,
        password: 'doctor123',
        role: 'doctor',
        phone: `55${Math.floor(100000 + Math.random() * 900000)}`
      });
      await Doctor.create({
        userId: user1._id,
        specialityId: spec._id,
        photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400',
        bio: `${spec.name} expérimenté avec plusieurs années de pratique.`,
        rating: parseFloat((Math.random() * (5 - 4) + 4).toFixed(1)),
        consultationFee: Math.floor(Math.random() * 5 + 5) * 10,
        address: 'Rue de la Clinique, Tunis',
        governorate: 'Tunis',
        isAvailable: true,
        isValidated: true
      });

      // Médecin Femme
      const d2FirstName = firstNamesF[i % firstNamesF.length];
      const d2LastName = lastNames[(i * 3 + 1) % lastNames.length];
      const email2 = `dr.${d2FirstName.toLowerCase()}.${d2LastName.replace(/\\s/g, '').toLowerCase()}@clinique.com`;
      createdDoctorsMails.push(email2);
      
      const user2 = await User.create({
        firstName: d2FirstName,
        lastName: d2LastName,
        email: email2,
        password: 'doctor123',
        role: 'doctor',
        phone: `55${Math.floor(100000 + Math.random() * 900000)}`
      });
      await Doctor.create({
        userId: user2._id,
        specialityId: spec._id,
        photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
        bio: `${spec.name} spécialisée avec plusieurs années d'expérience.`,
        rating: parseFloat((Math.random() * (5 - 4) + 4).toFixed(1)),
        consultationFee: Math.floor(Math.random() * 5 + 5) * 10,
        address: 'Avenue Médicale, Tunis',
        governorate: 'Tunis',
        isAvailable: true,
        isValidated: true
      });
    }

    console.log(`   ✅ ${createdDoctorsMails.length} médecins créés avec succès`);



    
    // --- 3. Créer un patient de démonstration ---
    console.log('🌱 Création du patient de démonstration...');
    await User.deleteMany({ email: 'patient@test.com' });
    const patient = await User.create({
      firstName: 'Mohamed',
      lastName: 'Test',
      email: 'patient@test.com',
      password: 'patient123',
      role: 'patient',
      phone: '55000000'
    });
    console.log(`   ✅ Patient créé: ${patient.email} / patient123`);

    console.log('\n============================================');
    console.log('🎉 Seed terminé avec succès!');
    console.log('============================================');
    console.log('📧 Comptes de connexion:');
    console.log(`   Admin:   ${adminEmail} / ${adminPassword}`);
    console.log(`   Médecins générés (mot de passe: doctor123). Exemples:`);
    console.log(`   - ${createdDoctorsMails[0]}`);
    console.log(`   - ${createdDoctorsMails[1]}`);
    console.log('   Patient: patient@test.com / patient123');
    console.log('============================================\n');

    // Fermer la connexion
    await mongoose.connection.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ Erreur lors du seed:', err);
    process.exit(1);
  }
};

// Lancer le seed
seedDB();
