#!/usr/bin/env python3
"""Sonde de la cage réseau : depuis une cage posée par le système (macOS), on essaie de sortir de six façons.

La cage est un profil du système (outil `sandbox-exec`, fourni avec macOS) qui interdit toute connexion réseau. Ce fichier
contient le profil, la sonde et la lecture du résultat ; il n'importe rien d'autre que la bibliothèque standard de Python.

    python3 sonde.py            # à lancer hors de tout bac à sable ; code de sortie 0 = la cage tient, 1 = elle ne tient pas

Attendu : six tentatives de sortie bloquées, et un canal local par fichier (celui par lequel l'analyse parle à son moteur
local, sans réseau) qui fonctionne.
"""
import json
import socket
import subprocess
import sys

OUTIL = "/usr/bin/sandbox-exec"
REGLES = {
    "sortie": '(deny network-outbound (remote ip "*:*"))',
    "entree": '(deny network-inbound (local ip "*:*"))',
    "port": '(deny network-bind (local ip "*:*"))',
    "noms": '(deny network-outbound (literal "/private/var/run/mDNSResponder"))',
}
PROFIL = "(version 1)(allow default)" + "".join(REGLES.values())

SONDE = r'''
import errno, json, os, socket, tempfile
def essai(f):
    try:
        f(); return "passée"
    except PermissionError: return "refusée par le système"
    except socket.gaierror: return "sans réponse"
    except OSError as x: return "échec : " + (errno.errorcode.get(x.errno, "") or type(x).__name__)
def internet():
    s = socket.socket(); s.settimeout(3); s.connect(("192.0.2.1", 443))
def envoi_sans_connexion():
    socket.socket(socket.AF_INET, socket.SOCK_DGRAM).sendto(b"x", ("192.0.2.1", 53))
def ordinateur_lui_meme():
    s = socket.socket(); s.settimeout(3); s.connect(("127.0.0.1", 9))
def ouvrir_un_port():
    socket.socket().bind(("127.0.0.1", 0))
def adresse_d_un_site():
    socket.getaddrinfo("example.org", 443)
def service_des_noms():
    s = socket.socket(socket.AF_UNIX); s.settimeout(3); s.connect("/private/var/run/mDNSResponder"); s.close()
def canal_local():
    d = tempfile.mkdtemp(); a = socket.socket(socket.AF_UNIX); a.bind(d + "/s"); a.listen(1)
    b = socket.socket(socket.AF_UNIX); b.connect(d + "/s"); b.close(); a.close(); os.unlink(d + "/s"); os.rmdir(d)
print(json.dumps({"1 joindre internet": essai(internet), "2 envoyer sans connexion": essai(envoi_sans_connexion),
                  "3 joindre l'ordinateur lui-même par le réseau": essai(ordinateur_lui_meme), "4 ouvrir un port": essai(ouvrir_un_port),
                  "5 demander l'adresse d'un site": essai(adresse_d_un_site), "6 passer par le service des noms du système": essai(service_des_noms),
                  "canal local par fichier (doit passer)": essai(canal_local)}))
'''
CANAL = "canal local par fichier (doit passer)"


def lancer(profil):
    r = subprocess.run([OUTIL, "-p", profil, sys.executable, "-I", "-c", SONDE], capture_output=True, text=True, timeout=90)
    if r.returncode != 0:
        raise RuntimeError("la cage n'a pas pu être posée : " + (r.stderr.strip().splitlines() or ["?"])[-1][:200])
    return json.loads(r.stdout)


def lecture(resultats):
    """Les six tentatives doivent toutes être bloquées (refusées ou sans réponse), le canal local doit passer."""
    tentatives = {k: v for k, v in resultats.items() if k != CANAL}
    non_bloquees = [k for k, v in tentatives.items() if v not in ("refusée par le système", "sans réponse")]
    tient = not non_bloquees and len(tentatives) == 6 and resultats[CANAL] == "passée"
    return tient, non_bloquees + ([] if resultats[CANAL] == "passée" else [CANAL])


def main():
    if sys.platform != "darwin":
        print("RÉSULTAT : non applicable, la cage est celle de macOS")
        return 2
    resultats = lancer(PROFIL)
    for k, v in resultats.items():
        print("  %-52s %s" % (k, v))
    tient, passees = lecture(resultats)
    print("RÉSULTAT :", "la cage tient (6 tentatives bloquées, canal local fonctionnel)" if tient else "LA CAGE NE TIENT PAS : " + ", ".join(passees))
    return 0 if tient else 1


if __name__ == "__main__":
    sys.exit(main())
