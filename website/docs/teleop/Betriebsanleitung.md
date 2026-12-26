---
title: Betriebsanleitung für OpenArm mit KER
---

# Betriebsanleitung für OpenArm mit KER

Diese Kurzanleitung gilt für einen eingerichteten Jetson mit zwei OpenArm-Armen, einem KER und Dora. Sie setzt das lokale Startskript `./teleop` und die Konfiguration `bimanual.yaml` in `~/openarm-teleop` voraus. In dieser Installation steuert der KER den linken Arm über `can4` und den rechten über `can5`.

## Sitzung starten

In jedem SSH-Terminal auf dem Jetson zuerst das Projekt öffnen und die Umgebung aktivieren.

```bash
cd ~/openarm-teleop
source .venv/bin/activate
```

Pro Roboter darf nur eine Steuerung laufen. Mit `systemctl --user is-active openarm-ker-teleop.service` prüfen, ob die bisherige Sitzung aktiv ist. Bei `active` die Arme mit `./teleop stop` anhalten. Sobald die Bewegung beendet ist und die Antriebe abgeschaltet sind, den bisherigen Dienst mit `systemctl --user stop openarm-ker-teleop.service` beenden.

Die folgende Sitzung einmal starten. Sie erlaubt, Aufnahmen unabhängig von der Armsteuerung zu beginnen und zu beenden.

```bash
dora up
dora start bimanual.yaml --name openarm --debug --detach
```

## Arme bedienen

| Aktion | Befehl |
| --- | --- |
| Beide Arme einschalten | `./teleop start` |
| Zustand beider Arme und des KER prüfen | `./teleop status` |
| Beide Arme in die konfigurierte Stopppose fahren und Antriebe abschalten | `./teleop stop` |

Beim Start und beim regulären Stopp fahren die Ellbogen in dieser Konfiguration auf etwa 90°. Den Bewegungsbereich freihalten und vor dem Abschalten beide Arme gegen Absinken sichern. Die Taste **STOP** auf dem KER-Display beendet die Übertragung der Sollwinkel. Die Arme können dabei ihre letzte Position unter Motorkraft halten.

## Demonstration aufnehmen

Sobald beide Arme dem KER folgen, in einem zweiten SSH-Terminal die Aufnahme starten. Jede Ausführung erzeugt eine neue Datei im Projektverzeichnis.

```bash
dora record bimanual.yaml --proxy --name openarm \
  --topics ker/follower_position_left,ker/follower_position_right,left/state,right/state \
  -o "demo_$(date +%Y%m%d_%H%M%S).drec"
```

Zum Beenden der Aufnahme im **Aufnahmeterminal** einmal **Strg+C** drücken und auf `Recording complete` warten. Die Arme lassen sich weiter steuern. Die Datei enthält die KER-Sollwinkel sowie Gelenkwinkel, Geschwindigkeiten und geschätzte Drehmomente beider Arme mit Zeitstempeln. Kamerabilder erfordern zusätzliche Kameraknoten und Aufnahmekanäle.

## Telemetrie anzeigen und Sitzung beenden

Die Motorzustände werden bei aktiven Armen automatisch erfasst. Für die Live-Anzeige in einem eigenen SSH-Terminal folgenden Befehl ausführen.

```bash
dora topic echo -d openarm left/state right/state
```

**Strg+C im Anzeigeterminal** schließt die Anzeige. Eine laufende Aufnahme wird fortgesetzt.

Zum Arbeitsende die Aufnahme beenden und `./teleop stop` ausführen. Sobald beide Arme stillstehen und die Antriebe abgeschaltet sind, die Sitzung mit `dora stop --name openarm` beenden.

[Dora-Dokumentation zu Aufnahme und Telemetrie](https://dora-rs.ai/dora/operations/debugging.html)
