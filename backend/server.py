from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Query, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'salesflow_secret_key')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Password hashing functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

# Create the main app
app = FastAPI(title="SalesFlow Pro API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: str
    nom: str
    prenom: str
    telephone: str
    adresse: str
    date_naissance: Optional[str] = None
    permis_sejour: Optional[str] = None
    compte_bancaire: Optional[str] = None
    date_entree: Optional[str] = None
    poste: str = "commercial"  # commercial or manager
    type_contrat: str = "CDI"  # Freelance, CDI, CDD
    code_connexion: Optional[str] = None
    is_validated: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserCreate(BaseModel):
    email: str
    nom: str
    prenom: str
    telephone: str
    adresse: str
    date_naissance: Optional[str] = None
    permis_sejour: Optional[str] = None
    compte_bancaire: Optional[str] = None
    date_entree: Optional[str] = None
    poste: str = "commercial"
    type_contrat: str = "CDI"
    code_connexion: str

class UserLogin(BaseModel):
    email: str
    code_connexion: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    nom: str
    prenom: str
    telephone: str
    adresse: str
    poste: str
    type_contrat: str
    is_validated: bool
    date_entree: Optional[str] = None

# RDV Téléphonique
class RdvTelephonique(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    date: str
    heure: str
    produit_service: str
    domaine_activite: str
    nom_entreprise: str
    personne_contact: str
    adresse: str
    numero: str
    rdv_pris: bool = False
    date_rdv_etablie: Optional[str] = None
    commentaires: str = ""
    status: str = "pending"  # pending, completed, cancelled, suggested
    suggested_to: Optional[List[str]] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RdvTelephoniqueCreate(BaseModel):
    date: str
    heure: str
    produit_service: str
    domaine_activite: str
    nom_entreprise: str
    personne_contact: str
    adresse: str
    numero: str
    rdv_pris: bool = False
    date_rdv_etablie: Optional[str] = None
    commentaires: str = ""

# RDV Client
class RdvClient(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    date_rdv: str
    heure_rdv: str
    produit_service: str
    domaine_activite: str
    nom_entreprise: str
    personne_contact: str
    adresse: str
    numero: str
    email_client: Optional[str] = None
    conclu: bool = False
    commentaires: str = ""
    status: str = "pending"  # pending, completed, cancelled, suggested
    suggested_to: Optional[List[str]] = None
    suggested_by: Optional[str] = None
    montant: Optional[float] = None
    # Visio fields
    is_visio: bool = False
    visio_room_id: Optional[str] = None
    visio_link: Optional[str] = None
    visio_link_sent: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class RdvClientCreate(BaseModel):
    date_rdv: str
    heure_rdv: str
    produit_service: str
    domaine_activite: str
    nom_entreprise: str
    personne_contact: str
    adresse: str
    numero: str
    email_client: Optional[str] = None
    conclu: bool = False
    commentaires: str = ""
    montant: Optional[float] = None
    is_visio: bool = False

# Objectifs
class Objectif(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # journalier or mensuel
    date: str
    objectif_ventes: int = 0
    objectif_rdv: int = 0
    realise_ventes: int = 0
    realise_rdv: int = 0
    atteint: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ObjectifCreate(BaseModel):
    type: str
    date: str
    objectif_ventes: int = 0
    objectif_rdv: int = 0

# Compte Rendu
class CompteRendu(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    date: str
    contenu: str
    rdv_effectues: int = 0
    rdv_conclus: int = 0
    difficultes: str = ""
    reussites: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CompteRenduCreate(BaseModel):
    date: str
    contenu: str
    rdv_effectues: int = 0
    rdv_conclus: int = 0
    difficultes: str = ""
    reussites: str = ""

# Message
class Message(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    sender_name: str
    group_type: str  # equipe, manager, private
    recipient_id: Optional[str] = None
    content: str
    is_mission: bool = False
    mission_accepted: Optional[bool] = None
    mission_category: Optional[str] = None
    read_by: List[str] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class MessageCreate(BaseModel):
    group_type: str
    recipient_id: Optional[str] = None
    content: str
    is_mission: bool = False
    mission_category: Optional[str] = None

# Suggestion RDV
class Suggestion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rdv_id: str
    rdv_type: str  # telephonique or client
    from_user_id: str
    from_user_name: str
    to_user_ids: List[str]
    nom_entreprise: str
    lieu: str
    date_heure: str
    accepted_by: Optional[str] = None
    status: str = "pending"  # pending, accepted, declined
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class SuggestionCreate(BaseModel):
    rdv_id: str
    rdv_type: str
    to_user_ids: List[str]

# Document
class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None  # None = all users
    category: str  # contrat, fiche_salariale, document_interne
    title: str
    filename: str
    content: str  # base64 encoded
    uploaded_by: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Formation
class Formation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # prestations, techniques_vente, gestion_application
    title: str
    description: str
    content_type: str  # fiche, brochure, video
    content_url: Optional[str] = None
    content: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class FormationCreate(BaseModel):
    category: str
    title: str
    description: str
    content_type: str
    content_url: Optional[str] = None

# Client Potentiel
class ClientPotentiel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nom_entreprise: str
    domaine_activite: str
    personne_contact: str
    adresse: str
    telephone: str
    email: Optional[str] = None
    notes: str = ""
    added_by: str
    shared_with: List[str] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ClientPotentielCreate(BaseModel):
    nom_entreprise: str
    domaine_activite: str
    personne_contact: str
    adresse: str
    telephone: str
    email: Optional[str] = None
    notes: str = ""

# Notification
class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # suggestion, message, mission, formation, rdv
    title: str
    content: str
    read: bool = False
    link: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# ==================== AUTH HELPERS ====================

def create_token(user_id: str, poste: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {"user_id": user_id, "poste": poste, "exp": expiration}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    user_dict = user.model_dump()
    user_dict["id"] = str(uuid.uuid4())
    user_dict["code_connexion"] = hash_password(user.code_connexion)
    user_dict["is_validated"] = False
    user_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.users.insert_one(user_dict)
    
    # Create notification for managers
    managers = await db.users.find({"poste": "manager", "is_validated": True}, {"_id": 0}).to_list(100)
    for manager in managers:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": manager["id"],
            "type": "inscription",
            "title": "Nouvelle inscription",
            "content": f"{user.prenom} {user.nom} demande à rejoindre l'équipe comme {user.poste}",
            "read": False,
            "link": "/manager/inscriptions",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    
    return {"message": "Inscription envoyée, en attente de validation"}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Email ou code incorrect")
    
    if not verify_password(credentials.code_connexion, user["code_connexion"]):
        raise HTTPException(status_code=401, detail="Email ou code incorrect")
    
    if not user.get("is_validated", False):
        raise HTTPException(status_code=403, detail="Compte en attente de validation")
    
    token = create_token(user["id"], user["poste"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "nom": user["nom"],
            "prenom": user["prenom"],
            "poste": user["poste"],
            "telephone": user["telephone"]
        }
    }

@api_router.get("/auth/me")
async def get_current_user(payload: dict = Depends(verify_token)):
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0, "code_connexion": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return user

# ==================== USERS ROUTES ====================

@api_router.get("/users")
async def get_users(payload: dict = Depends(verify_token)):
    users = await db.users.find({"is_validated": True}, {"_id": 0, "code_connexion": 0}).to_list(1000)
    return users

@api_router.get("/users/commerciaux")
async def get_commerciaux(payload: dict = Depends(verify_token)):
    users = await db.users.find({"poste": "commercial", "is_validated": True}, {"_id": 0, "code_connexion": 0}).to_list(1000)
    return users

@api_router.get("/users/pending")
async def get_pending_users(payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    users = await db.users.find({"is_validated": False}, {"_id": 0, "code_connexion": 0}).to_list(1000)
    return users

@api_router.post("/users/{user_id}/validate")
async def validate_user(user_id: str, payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    result = await db.users.update_one({"id": user_id}, {"$set": {"is_validated": True}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    # Notify user
    notif = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "type": "validation",
        "title": "Compte validé",
        "content": "Votre compte a été validé. Bienvenue dans l'équipe!",
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notifications.insert_one(notif)
    
    return {"message": "Utilisateur validé"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return {"message": "Utilisateur supprimé"}

# ==================== RDV TELEPHONIQUE ROUTES ====================

@api_router.post("/rdv-telephonique")
async def create_rdv_tel(rdv: RdvTelephoniqueCreate, payload: dict = Depends(verify_token)):
    rdv_dict = rdv.model_dump()
    rdv_obj = RdvTelephonique(user_id=payload["user_id"], **rdv_dict)
    await db.rdv_telephonique.insert_one(rdv_obj.model_dump())
    return rdv_obj

@api_router.get("/rdv-telephonique")
async def get_rdv_tel(
    user_id: Optional[str] = None,
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if payload["poste"] != "manager" and not user_id:
        query["user_id"] = payload["user_id"]
    elif user_id:
        query["user_id"] = user_id
    
    if date_start and date_end:
        query["date"] = {"$gte": date_start, "$lte": date_end}
    
    rdvs = await db.rdv_telephonique.find(query, {"_id": 0}).to_list(1000)
    return rdvs

@api_router.put("/rdv-telephonique/{rdv_id}")
async def update_rdv_tel(rdv_id: str, rdv: RdvTelephoniqueCreate, payload: dict = Depends(verify_token)):
    result = await db.rdv_telephonique.update_one(
        {"id": rdv_id},
        {"$set": rdv.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    return {"message": "RDV mis à jour"}

@api_router.delete("/rdv-telephonique/{rdv_id}")
async def delete_rdv_tel(rdv_id: str, payload: dict = Depends(verify_token)):
    result = await db.rdv_telephonique.delete_one({"id": rdv_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    return {"message": "RDV supprimé"}

# ==================== RDV CLIENT ROUTES ====================

@api_router.post("/rdv-client")
async def create_rdv_client(rdv: RdvClientCreate, payload: dict = Depends(verify_token)):
    rdv_dict = rdv.model_dump()
    rdv_obj = RdvClient(user_id=payload["user_id"], **rdv_dict)
    
    # Generate visio link if is_visio
    if rdv.is_visio:
        room_id = f"salesflow-{rdv_obj.id[:8]}"
        rdv_obj.visio_room_id = room_id
        rdv_obj.visio_link = f"https://meet.jit.si/{room_id}"
    
    await db.rdv_client.insert_one(rdv_obj.model_dump())
    return rdv_obj

@api_router.get("/rdv-client")
async def get_rdv_client(
    user_id: Optional[str] = None,
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    status: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if payload["poste"] != "manager" and not user_id:
        query["user_id"] = payload["user_id"]
    elif user_id:
        query["user_id"] = user_id
    
    if date_start and date_end:
        query["date_rdv"] = {"$gte": date_start, "$lte": date_end}
    
    if status:
        query["status"] = status
    
    rdvs = await db.rdv_client.find(query, {"_id": 0}).to_list(1000)
    return rdvs

@api_router.put("/rdv-client/{rdv_id}")
async def update_rdv_client(rdv_id: str, rdv: RdvClientCreate, payload: dict = Depends(verify_token)):
    update_data = rdv.model_dump()
    
    # Generate visio link if switching to visio
    if rdv.is_visio:
        existing = await db.rdv_client.find_one({"id": rdv_id}, {"_id": 0})
        if existing and not existing.get("visio_room_id"):
            room_id = f"salesflow-{rdv_id[:8]}"
            update_data["visio_room_id"] = room_id
            update_data["visio_link"] = f"https://meet.jit.si/{room_id}"
    
    result = await db.rdv_client.update_one(
        {"id": rdv_id},
        {"$set": update_data}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    return {"message": "RDV mis à jour"}

# ==================== VISIO ROUTES ====================

class SendVisioLinkRequest(BaseModel):
    rdv_id: str
    message: Optional[str] = None

@api_router.post("/rdv-client/{rdv_id}/send-visio-link")
async def send_visio_link(rdv_id: str, payload: dict = Depends(verify_token)):
    """Mark visio link as sent (in real app, would send email/SMS)"""
    rdv = await db.rdv_client.find_one({"id": rdv_id}, {"_id": 0})
    if not rdv:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    
    if not rdv.get("is_visio"):
        raise HTTPException(status_code=400, detail="Ce RDV n'est pas en visio")
    
    await db.rdv_client.update_one(
        {"id": rdv_id},
        {"$set": {"visio_link_sent": True}}
    )
    
    # Get commercial info
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    
    return {
        "message": "Lien visio prêt à envoyer",
        "visio_link": rdv.get("visio_link"),
        "rdv_info": {
            "entreprise": rdv.get("nom_entreprise"),
            "contact": rdv.get("personne_contact"),
            "date": rdv.get("date_rdv"),
            "heure": rdv.get("heure_rdv"),
            "email_client": rdv.get("email_client"),
            "commercial": f"{user.get('prenom')} {user.get('nom')}"
        }
    }

@api_router.get("/rdv-client/{rdv_id}/visio-info")
async def get_visio_info(rdv_id: str, payload: dict = Depends(verify_token)):
    """Get visio information for a RDV"""
    rdv = await db.rdv_client.find_one({"id": rdv_id}, {"_id": 0})
    if not rdv:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    
    user = await db.users.find_one({"id": rdv.get("user_id")}, {"_id": 0})
    
    return {
        "is_visio": rdv.get("is_visio", False),
        "visio_link": rdv.get("visio_link"),
        "visio_room_id": rdv.get("visio_room_id"),
        "visio_link_sent": rdv.get("visio_link_sent", False),
        "rdv_info": {
            "id": rdv.get("id"),
            "entreprise": rdv.get("nom_entreprise"),
            "contact": rdv.get("personne_contact"),
            "email_client": rdv.get("email_client"),
            "date": rdv.get("date_rdv"),
            "heure": rdv.get("heure_rdv"),
            "produit": rdv.get("produit_service"),
            "commercial": f"{user.get('prenom', '')} {user.get('nom', '')}" if user else "N/A"
        }
    }

# Public endpoint for clients to get meeting info (no auth required)
@api_router.get("/visio/join/{room_id}")
async def get_public_visio_info(room_id: str):
    """Public endpoint for clients to get meeting information"""
    rdv = await db.rdv_client.find_one({"visio_room_id": room_id}, {"_id": 0})
    if not rdv:
        raise HTTPException(status_code=404, detail="Réunion non trouvée")
    
    user = await db.users.find_one({"id": rdv.get("user_id")}, {"_id": 0})
    
    return {
        "visio_link": rdv.get("visio_link"),
        "entreprise": rdv.get("nom_entreprise"),
        "date": rdv.get("date_rdv"),
        "heure": rdv.get("heure_rdv"),
        "commercial": f"{user.get('prenom', '')} {user.get('nom', '')}" if user else "Votre conseiller"
    }

@api_router.delete("/rdv-client/{rdv_id}")
async def delete_rdv_client(rdv_id: str, payload: dict = Depends(verify_token)):
    result = await db.rdv_client.delete_one({"id": rdv_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    return {"message": "RDV supprimé"}

# ==================== RDV NON CONCLUS (MANAGER) ====================

@api_router.get("/rdv-non-conclus")
async def get_rdv_non_conclus(payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    rdv_tel = await db.rdv_telephonique.find({"rdv_pris": False}, {"_id": 0}).to_list(1000)
    rdv_client = await db.rdv_client.find({"conclu": False}, {"_id": 0}).to_list(1000)
    
    return {"rdv_telephonique": rdv_tel, "rdv_client": rdv_client}

# ==================== OBJECTIFS ROUTES ====================

@api_router.post("/objectifs")
async def create_objectif(obj: ObjectifCreate, payload: dict = Depends(verify_token)):
    obj_dict = obj.model_dump()
    obj_data = Objectif(user_id=payload["user_id"], **obj_dict)
    await db.objectifs.insert_one(obj_data.model_dump())
    return obj_data

@api_router.get("/objectifs")
async def get_objectifs(
    user_id: Optional[str] = None,
    type: Optional[str] = None,
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if payload["poste"] != "manager" and not user_id:
        query["user_id"] = payload["user_id"]
    elif user_id:
        query["user_id"] = user_id
    
    if type:
        query["type"] = type
    
    if date_start and date_end:
        query["date"] = {"$gte": date_start, "$lte": date_end}
    
    objectifs = await db.objectifs.find(query, {"_id": 0}).to_list(1000)
    return objectifs

@api_router.put("/objectifs/{obj_id}")
async def update_objectif(obj_id: str, obj: ObjectifCreate, payload: dict = Depends(verify_token)):
    update_data = obj.model_dump()
    # Calculate if objective is met
    result = await db.objectifs.update_one(
        {"id": obj_id},
        {"$set": update_data}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Objectif non trouvé")
    return {"message": "Objectif mis à jour"}

# ==================== COMPTE RENDU ROUTES ====================

@api_router.post("/comptes-rendus")
async def create_compte_rendu(cr: CompteRenduCreate, payload: dict = Depends(verify_token)):
    cr_dict = cr.model_dump()
    cr_obj = CompteRendu(user_id=payload["user_id"], **cr_dict)
    await db.comptes_rendus.insert_one(cr_obj.model_dump())
    
    # Notify managers
    managers = await db.users.find({"poste": "manager", "is_validated": True}, {"_id": 0}).to_list(100)
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    for manager in managers:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": manager["id"],
            "type": "compte_rendu",
            "title": "Nouveau compte rendu",
            "content": f"{user['prenom']} {user['nom']} a soumis son compte rendu du {cr.date}",
            "read": False,
            "link": "/manager/comptes-rendus",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    
    return cr_obj

@api_router.get("/comptes-rendus")
async def get_comptes_rendus(
    user_id: Optional[str] = None,
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if payload["poste"] != "manager" and not user_id:
        query["user_id"] = payload["user_id"]
    elif user_id:
        query["user_id"] = user_id
    
    if date_start and date_end:
        query["date"] = {"$gte": date_start, "$lte": date_end}
    
    crs = await db.comptes_rendus.find(query, {"_id": 0}).to_list(1000)
    return crs

# ==================== MESSAGES ROUTES ====================

@api_router.post("/messages")
async def create_message(msg: MessageCreate, payload: dict = Depends(verify_token)):
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    
    # Check permissions for manager group
    if msg.group_type == "manager" and payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Seul le manager peut envoyer dans ce groupe")
    
    msg_obj = Message(
        sender_id=payload["user_id"],
        sender_name=f"{user['prenom']} {user['nom']}",
        **msg.model_dump()
    )
    await db.messages.insert_one(msg_obj.model_dump())
    
    # Create notifications
    if msg.group_type == "private" and msg.recipient_id:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": msg.recipient_id,
            "type": "message",
            "title": "Nouveau message",
            "content": f"{user['prenom']} {user['nom']} vous a envoyé un message",
            "read": False,
            "link": "/messagerie",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    elif msg.group_type in ["equipe", "manager"]:
        users = await db.users.find({"is_validated": True, "id": {"$ne": payload["user_id"]}}, {"_id": 0}).to_list(1000)
        for u in users:
            notif = {
                "id": str(uuid.uuid4()),
                "user_id": u["id"],
                "type": "message" if not msg.is_mission else "mission",
                "title": "Nouveau message" if not msg.is_mission else "Nouvelle mission",
                "content": f"Message dans le groupe {'Équipe' if msg.group_type == 'equipe' else 'Manager'}",
                "read": False,
                "link": "/messagerie",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.notifications.insert_one(notif)
    
    return msg_obj

@api_router.get("/messages")
async def get_messages(
    group_type: Optional[str] = None,
    recipient_id: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if group_type:
        query["group_type"] = group_type
    
    if group_type == "private":
        query["$or"] = [
            {"sender_id": payload["user_id"], "recipient_id": recipient_id},
            {"sender_id": recipient_id, "recipient_id": payload["user_id"]}
        ]
    
    messages = await db.messages.find(query, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return messages

@api_router.post("/messages/{msg_id}/accept-mission")
async def accept_mission(msg_id: str, payload: dict = Depends(verify_token)):
    result = await db.messages.update_one(
        {"id": msg_id, "is_mission": True},
        {"$set": {"mission_accepted": True}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Mission non trouvée")
    return {"message": "Mission acceptée. Nous vous remercions de votre coopération et nous vous souhaitons beaucoup de succès dans l'accomplissement de votre mission"}

@api_router.post("/messages/{msg_id}/decline-mission")
async def decline_mission(msg_id: str, payload: dict = Depends(verify_token)):
    result = await db.messages.update_one(
        {"id": msg_id, "is_mission": True},
        {"$set": {"mission_accepted": False}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Mission non trouvée")
    return {"message": "Mission déclinée"}

# ==================== SUGGESTIONS ROUTES ====================

@api_router.post("/suggestions")
async def create_suggestion(sugg: SuggestionCreate, payload: dict = Depends(verify_token)):
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    
    # Get RDV details
    if sugg.rdv_type == "telephonique":
        rdv = await db.rdv_telephonique.find_one({"id": sugg.rdv_id}, {"_id": 0})
    else:
        rdv = await db.rdv_client.find_one({"id": sugg.rdv_id}, {"_id": 0})
    
    if not rdv:
        raise HTTPException(status_code=404, detail="RDV non trouvé")
    
    sugg_obj = Suggestion(
        from_user_id=payload["user_id"],
        from_user_name=f"{user['prenom']} {user['nom']}",
        nom_entreprise=rdv["nom_entreprise"],
        lieu=rdv["adresse"],
        date_heure=f"{rdv.get('date_rdv', rdv.get('date'))} à {rdv.get('heure_rdv', rdv.get('heure'))}",
        **sugg.model_dump()
    )
    await db.suggestions.insert_one(sugg_obj.model_dump())
    
    # Notify recipients
    for user_id in sugg.to_user_ids:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "type": "suggestion",
            "title": "Suggestion de RDV",
            "content": f"{user['prenom']} {user['nom']} vous propose un rendez-vous client avec {rdv['nom_entreprise']}",
            "read": False,
            "link": "/suggestions",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    
    return sugg_obj

@api_router.get("/suggestions")
async def get_suggestions(payload: dict = Depends(verify_token)):
    query = {"$or": [
        {"to_user_ids": payload["user_id"]},
        {"from_user_id": payload["user_id"]}
    ]}
    suggestions = await db.suggestions.find(query, {"_id": 0}).to_list(1000)
    return suggestions

@api_router.post("/suggestions/{sugg_id}/accept")
async def accept_suggestion(sugg_id: str, payload: dict = Depends(verify_token)):
    sugg = await db.suggestions.find_one({"id": sugg_id}, {"_id": 0})
    if not sugg:
        raise HTTPException(status_code=404, detail="Suggestion non trouvée")
    
    # Get original RDV and copy to new user
    if sugg["rdv_type"] == "telephonique":
        rdv = await db.rdv_telephonique.find_one({"id": sugg["rdv_id"]}, {"_id": 0})
        if rdv:
            new_rdv = {**rdv, "id": str(uuid.uuid4()), "user_id": payload["user_id"]}
            await db.rdv_telephonique.insert_one(new_rdv)
    else:
        rdv = await db.rdv_client.find_one({"id": sugg["rdv_id"]}, {"_id": 0})
        if rdv:
            new_rdv = {**rdv, "id": str(uuid.uuid4()), "user_id": payload["user_id"]}
            await db.rdv_client.insert_one(new_rdv)
    
    await db.suggestions.update_one(
        {"id": sugg_id},
        {"$set": {"status": "accepted", "accepted_by": payload["user_id"]}}
    )
    
    return {"message": "Suggestion acceptée, le RDV a été ajouté à votre planning"}

@api_router.post("/suggestions/{sugg_id}/decline")
async def decline_suggestion(sugg_id: str, payload: dict = Depends(verify_token)):
    result = await db.suggestions.update_one(
        {"id": sugg_id},
        {"$set": {"status": "declined"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Suggestion non trouvée")
    return {"message": "Suggestion déclinée"}

# ==================== DOCUMENTS ROUTES ====================

@api_router.post("/documents")
async def upload_document(
    category: str = Query(...),
    title: str = Query(...),
    user_id: Optional[str] = Query(None),
    file: UploadFile = File(...),
    payload: dict = Depends(verify_token)
):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    content = await file.read()
    content_b64 = base64.b64encode(content).decode()
    
    doc = Document(
        user_id=user_id,
        category=category,
        title=title,
        filename=file.filename,
        content=content_b64,
        uploaded_by=payload["user_id"]
    )
    await db.documents.insert_one(doc.model_dump())
    
    return {"id": doc.id, "message": "Document uploadé"}

@api_router.get("/documents")
async def get_documents(
    category: Optional[str] = None,
    user_id: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query = {}
    if payload["poste"] != "manager":
        query["$or"] = [{"user_id": None}, {"user_id": payload["user_id"]}]
    elif user_id:
        query["$or"] = [{"user_id": None}, {"user_id": user_id}]
    
    if category:
        query["category"] = category
    
    # Exclude content for listing
    docs = await db.documents.find(query, {"_id": 0, "content": 0}).to_list(1000)
    return docs

@api_router.get("/documents/{doc_id}")
async def get_document(doc_id: str, payload: dict = Depends(verify_token)):
    doc = await db.documents.find_one({"id": doc_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document non trouvé")
    return doc

@api_router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str, payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    result = await db.documents.delete_one({"id": doc_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document non trouvé")
    return {"message": "Document supprimé"}

# ==================== FORMATIONS ROUTES ====================

@api_router.post("/formations")
async def create_formation(formation: FormationCreate, payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    form_obj = Formation(**formation.model_dump())
    await db.formations.insert_one(form_obj.model_dump())
    
    # Notify all users
    users = await db.users.find({"is_validated": True}, {"_id": 0}).to_list(1000)
    for user in users:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "type": "formation",
            "title": "Nouvelle formation",
            "content": f"Une nouvelle formation est disponible: {formation.title}",
            "read": False,
            "link": "/formations",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    
    return form_obj

@api_router.get("/formations")
async def get_formations(category: Optional[str] = None, payload: dict = Depends(verify_token)):
    query = {}
    if category:
        query["category"] = category
    
    formations = await db.formations.find(query, {"_id": 0}).to_list(1000)
    return formations

@api_router.delete("/formations/{form_id}")
async def delete_formation(form_id: str, payload: dict = Depends(verify_token)):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    result = await db.formations.delete_one({"id": form_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Formation non trouvée")
    return {"message": "Formation supprimée"}

# ==================== CLIENTS POTENTIELS ROUTES ====================

@api_router.post("/clients-potentiels")
async def create_client_potentiel(client: ClientPotentielCreate, payload: dict = Depends(verify_token)):
    client_obj = ClientPotentiel(added_by=payload["user_id"], **client.model_dump())
    await db.clients_potentiels.insert_one(client_obj.model_dump())
    return client_obj

@api_router.get("/clients-potentiels")
async def get_clients_potentiels(payload: dict = Depends(verify_token)):
    query = {"$or": [
        {"added_by": payload["user_id"]},
        {"shared_with": payload["user_id"]}
    ]}
    if payload["poste"] == "manager":
        query = {}
    
    clients = await db.clients_potentiels.find(query, {"_id": 0}).to_list(1000)
    return clients

@api_router.post("/clients-potentiels/{client_id}/share")
async def share_client_potentiel(client_id: str, user_ids: List[str], payload: dict = Depends(verify_token)):
    result = await db.clients_potentiels.update_one(
        {"id": client_id},
        {"$addToSet": {"shared_with": {"$each": user_ids}}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Client non trouvé")
    
    # Notify users
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    for uid in user_ids:
        notif = {
            "id": str(uuid.uuid4()),
            "user_id": uid,
            "type": "client_potentiel",
            "title": "Client potentiel partagé",
            "content": f"{user['prenom']} {user['nom']} a partagé un client potentiel avec vous",
            "read": False,
            "link": "/clients-potentiels",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.notifications.insert_one(notif)
    
    return {"message": "Client partagé"}

@api_router.delete("/clients-potentiels/{client_id}")
async def delete_client_potentiel(client_id: str, payload: dict = Depends(verify_token)):
    result = await db.clients_potentiels.delete_one({"id": client_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Client non trouvé")
    return {"message": "Client supprimé"}

# ==================== NOTIFICATIONS ROUTES ====================

@api_router.get("/notifications")
async def get_notifications(payload: dict = Depends(verify_token)):
    notifs = await db.notifications.find(
        {"user_id": payload["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return notifs

@api_router.get("/notifications/unread-count")
async def get_unread_count(payload: dict = Depends(verify_token)):
    count = await db.notifications.count_documents({"user_id": payload["user_id"], "read": False})
    return {"count": count}

@api_router.post("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str, payload: dict = Depends(verify_token)):
    await db.notifications.update_one({"id": notif_id}, {"$set": {"read": True}})
    return {"message": "Notification marquée comme lue"}

@api_router.post("/notifications/read-all")
async def mark_all_notifications_read(payload: dict = Depends(verify_token)):
    await db.notifications.update_many(
        {"user_id": payload["user_id"]},
        {"$set": {"read": True}}
    )
    return {"message": "Toutes les notifications marquées comme lues"}

# ==================== PERFORMANCES ROUTES ====================

@api_router.get("/performances")
async def get_performances(
    user_id: Optional[str] = None,
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    query_user = user_id if user_id else payload["user_id"]
    if payload["poste"] != "manager" and user_id and user_id != payload["user_id"]:
        raise HTTPException(status_code=403, detail="Accès non autorisé")
    
    date_query = {}
    if date_start and date_end:
        date_query = {"$gte": date_start, "$lte": date_end}
    
    # RDV Téléphoniques
    tel_query = {"user_id": query_user}
    if date_query:
        tel_query["date"] = date_query
    rdv_tel_total = await db.rdv_telephonique.count_documents(tel_query)
    rdv_tel_pris = await db.rdv_telephonique.count_documents({**tel_query, "rdv_pris": True})
    
    # RDV Clients
    client_query = {"user_id": query_user}
    if date_query:
        client_query["date_rdv"] = date_query
    rdv_client_total = await db.rdv_client.count_documents(client_query)
    rdv_client_conclus = await db.rdv_client.count_documents({**client_query, "conclu": True})
    rdv_client_non_conclus = await db.rdv_client.count_documents({**client_query, "conclu": False})
    
    # Calculate revenue (commissions)
    rdv_conclus = await db.rdv_client.find({**client_query, "conclu": True}, {"_id": 0}).to_list(1000)
    benefice_brut = 0
    for rdv in rdv_conclus:
        montant = rdv.get("montant", 0) or 0
        service = rdv.get("produit_service", "")
        if service in ["Standard", "Guest"]:
            benefice_brut += montant * 0.16
        elif service in ["Optimisation Starter", "Optimisation Elite"]:
            benefice_brut += montant * 0.08
    
    return {
        "rdv_telephonique": {
            "total": rdv_tel_total,
            "pris": rdv_tel_pris,
            "non_pris": rdv_tel_total - rdv_tel_pris
        },
        "rdv_client": {
            "total": rdv_client_total,
            "conclus": rdv_client_conclus,
            "non_conclus": rdv_client_non_conclus
        },
        "benefice": {
            "brut": round(benefice_brut, 2),
            "net": round(benefice_brut * 0.8, 2)  # 20% charges
        }
    }

@api_router.get("/performances/all")
async def get_all_performances(
    date_start: Optional[str] = None,
    date_end: Optional[str] = None,
    payload: dict = Depends(verify_token)
):
    if payload["poste"] != "manager":
        raise HTTPException(status_code=403, detail="Accès réservé aux managers")
    
    users = await db.users.find({"poste": "commercial", "is_validated": True}, {"_id": 0}).to_list(1000)
    performances = []
    
    for user in users:
        perf = await get_performances(user["id"], date_start, date_end, payload)
        performances.append({
            "user_id": user["id"],
            "nom": user["nom"],
            "prenom": user["prenom"],
            **perf
        })
    
    return performances

# ==================== MISSION TEMPLATES ====================

MISSION_TEMPLATES = [
    {"category": "prospection_presentiel", "text": "Pouvez-vous prospecter aujourd'hui uniquement en présentiel ?"},
    {"category": "prospection_telephone", "text": "Pouvez-vous prospecter aujourd'hui par téléphone ?"},
    {"category": "liste_prospects", "text": "Pouvez-vous m'établir une liste de clients potentiels avec leurs coordonnées précises ?"},
    {"category": "liste_secteur_service", "text": "Pouvez-vous m'établir une liste de clients potentiels du secteur du service ?"},
    {"category": "liste_secteur_produits", "text": "Pouvez-vous m'établir une liste de clients potentiels du secteur des produits ?"},
    {"category": "liste_textile", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine de la vente textile ?"},
    {"category": "liste_bureautique", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine de la bureautique ?"},
    {"category": "liste_informatique", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine de l'informatique ?"},
    {"category": "liste_restauration", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine de la restauration ?"},
    {"category": "liste_personnel_maison", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine du personnel de maison ?"},
    {"category": "liste_soins_beaute", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine des soins et beauté ?"},
    {"category": "liste_divertissement", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine du divertissement ?"},
    {"category": "liste_education", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine de l'éducation ?"},
    {"category": "liste_administratif", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine administratif ?"},
    {"category": "liste_sport", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine du sport ?"},
    {"category": "liste_tourisme", "text": "Pouvez-vous m'établir une liste de clients potentiels du domaine du tourisme ?"},
    {"category": "recruter_commerciaux", "text": "Pouvez-vous recruter de nouveaux commerciaux ?"},
    {"category": "annonce_commerciaux", "text": "Pouvez-vous mettre une annonce pour de nouveaux commerciaux ?"},
    {"category": "contacter_commerciaux", "text": "Pouvez-vous contacter les nouveaux commerciaux ?"},
    {"category": "formation_commerciaux", "text": "Pouvez-vous prendre en charge la formation des nouveaux commerciaux ?"},
    {"category": "compte_rendu_difficultes", "text": "Pouvez-vous me faire un compte rendu de vos difficultés ?"},
    {"category": "compte_rendu_facilites", "text": "Pouvez-vous me faire un compte rendu de vos facilités ?"},
    {"category": "promotion_reseaux", "text": "Pouvez-vous vous occuper de la promotion sur les réseaux ?"},
    {"category": "accompagner_collegue", "text": "Pouvez-vous accompagner votre collègue dans sa journée de prospect ?"},
]

@api_router.get("/mission-templates")
async def get_mission_templates(payload: dict = Depends(verify_token)):
    return MISSION_TEMPLATES

# ==================== PRODUCTS/SERVICES ====================

PRODUCTS_SERVICES = [
    {"id": "standard", "name": "Standard", "commission": 0.16},
    {"id": "guest", "name": "Guest", "commission": 0.16},
    {"id": "optimisation_starter", "name": "Optimisation Starter", "commission": 0.08},
    {"id": "optimisation_elite", "name": "Optimisation Elite", "commission": 0.08},
]

@api_router.get("/products-services")
async def get_products_services():
    return PRODUCTS_SERVICES

# ==================== ACTIVITY DOMAINS ====================

DOMAINES_ACTIVITE = [
    "Textile", "Bureautique", "Informatique", "Restauration",
    "Personnel de maison", "Soins et beauté", "Divertissement",
    "Éducation", "Administratif", "Sport", "Tourisme", "Événementiel", "Autre"
]

@api_router.get("/domaines-activite")
async def get_domaines_activite():
    return DOMAINES_ACTIVITE

# ==================== DASHBOARD STATS ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(payload: dict = Depends(verify_token)):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    user_id = payload["user_id"]
    
    # Today's appointments
    rdv_today = await db.rdv_client.count_documents({"user_id": user_id, "date_rdv": today})
    
    # Pending suggestions
    pending_suggestions = await db.suggestions.count_documents({
        "to_user_ids": user_id,
        "status": "pending"
    })
    
    # Unread messages
    unread_messages = await db.notifications.count_documents({
        "user_id": user_id,
        "type": "message",
        "read": False
    })
    
    # Today's objective
    objective = await db.objectifs.find_one({"user_id": user_id, "date": today, "type": "journalier"}, {"_id": 0})
    
    return {
        "rdv_today": rdv_today,
        "pending_suggestions": pending_suggestions,
        "unread_messages": unread_messages,
        "objective": objective
    }

# ==================== WEBHOOK TITELLI ====================

@api_router.post("/webhook/titelli")
async def receive_titelli_webhook(request: Request):
    """Receive webhooks from Titelli"""
    try:
        payload = await request.json()
        
        event_type = payload.get("event_type")
        data = payload.get("data", {})
        secret = payload.get("secret")
        
        # Vérifier le secret (optionnel mais recommandé)
        # if secret != os.environ.get("TITELLI_WEBHOOK_SECRET"):
        #     raise HTTPException(status_code=401, detail="Invalid secret")
        
        if event_type == "enterprise_created":
            # Créer ou mettre à jour l'entreprise dans SalonPro
            enterprise_data = {
                "titelli_id": data.get("enterprise_id"),
                "business_name": data.get("business_name"),
                "email": data.get("email"),
                "phone": data.get("phone"),
                "category": data.get("category"),
                "address": data.get("address"),
                "city": data.get("city"),
                "logo": data.get("logo"),
                "cover_image": data.get("cover_image"),
                "synced_from_titelli": True,
                "synced_at": datetime.now(timezone.utc).isoformat()
            }
            
            # Vérifier si l'entreprise existe déjà
            existing_enterprise = await db.enterprises.find_one({"titelli_id": data.get("enterprise_id")})
            
            if existing_enterprise:
                await db.enterprises.update_one(
                    {"titelli_id": data.get("enterprise_id")},
                    {"$set": enterprise_data}
                )
            else:
                enterprise_data["id"] = str(uuid.uuid4())
                enterprise_data["created_at"] = datetime.now(timezone.utc).isoformat()
                await db.enterprises.insert_one(enterprise_data)
            
            # CRÉER AUTOMATIQUEMENT LE COMPTE UTILISATEUR (commercial)
            email = data.get("email")
            password = data.get("password") or data.get("code_connexion")
            
            if email and password:
                # Vérifier si l'utilisateur existe déjà
                existing_user = await db.users.find_one({"email": email})
                
                if not existing_user:
                    # Créer le compte utilisateur
                    user_data = {
                        "id": str(uuid.uuid4()),
                        "titelli_id": data.get("enterprise_id"),
                        "email": email,
                        "nom": data.get("business_name", ""),
                        "prenom": data.get("owner_name", ""),
                        "telephone": data.get("phone", ""),
                        "adresse": f"{data.get('address', '')} {data.get('city', '')}".strip(),
                        "poste": "commercial",
                        "type_contrat": "CDI",
                        "code_connexion": bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
                        "is_validated": True,
                        "synced_from_titelli": True,
                        "created_at": datetime.now(timezone.utc).isoformat()
                    }
                    await db.users.insert_one(user_data)
                    return {"success": True, "message": "Enterprise and user account created"}
                else:
                    # Mettre à jour le compte existant
                    await db.users.update_one(
                        {"email": email},
                        {"$set": {
                            "titelli_id": data.get("enterprise_id"),
                            "synced_from_titelli": True,
                            "synced_at": datetime.now(timezone.utc).isoformat()
                        }}
                    )
                    return {"success": True, "message": "Enterprise created, user account updated"}
            
            return {"success": True, "message": "Enterprise synced (no user credentials provided)"}
            
        elif event_type == "appointment_created":
            # Créer le RDV dans la collection rdv_client
            rdv_data = {
                "id": str(uuid.uuid4()),
                "titelli_id": data.get("appointment_id"),
                "user_id": data.get("user_id"),
                "enterprise_id": data.get("enterprise_id"),
                "date_rdv": data.get("date"),
                "heure": data.get("time"),
                "nom_entreprise": data.get("business_name"),
                "contact": data.get("client_name"),
                "telephone": data.get("client_phone"),
                "email_client": data.get("client_email"),
                "service": data.get("service_name"),
                "statut": data.get("status", "planifié"),
                "synced_from_titelli": True,
                "synced_at": datetime.now(timezone.utc).isoformat(),
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            
            # Vérifier si le RDV existe déjà
            existing = await db.rdv_client.find_one({"titelli_id": data.get("appointment_id")})
            
            if existing:
                await db.rdv_client.update_one(
                    {"titelli_id": data.get("appointment_id")},
                    {"$set": rdv_data}
                )
                return {"success": True, "message": "Appointment updated"}
            else:
                await db.rdv_client.insert_one(rdv_data)
                return {"success": True, "message": "Appointment created"}
            
        elif event_type == "service_created":
            # Créer le service
            service_data = {
                "id": str(uuid.uuid4()),
                "titelli_id": data.get("service_id"),
                "enterprise_id": data.get("enterprise_id"),
                "name": data.get("name"),
                "description": data.get("description"),
                "price": data.get("price"),
                "duration": data.get("duration"),
                "category": data.get("category"),
                "synced_from_titelli": True,
                "synced_at": datetime.now(timezone.utc).isoformat(),
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            
            # Vérifier si le service existe déjà
            existing = await db.services.find_one({"titelli_id": data.get("service_id")})
            
            if existing:
                await db.services.update_one(
                    {"titelli_id": data.get("service_id")},
                    {"$set": service_data}
                )
                return {"success": True, "message": "Service updated"}
            else:
                await db.services.insert_one(service_data)
                return {"success": True, "message": "Service created"}
        
        return {"success": True, "message": f"Event {event_type} received"}
        
    except Exception as e:
        print(f"Webhook error: {str(e)}")
        return {"success": False, "error": str(e)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
