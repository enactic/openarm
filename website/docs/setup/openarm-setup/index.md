---
description: Setup guide for OpenArm robotic arm
---

# OpenArm Setup Guide

This guide walks you through setting up your OpenArm robotic arm from hardware connections to software testing. Follow each step in order for a successful setup.

## Step 0: Prerequisites & Requirements {/* #step-0-prerequisites--requirements */}

Make sure you have motors and communication devices at your hands.

### Hardware Requirements {/* #hardware-requirements */}
- OpenArm robotic arm with Damiao motors
- 24 V power supply with appropriate current capacity
- Cables (the ones come with the motor package should be enough)

### Communication Device Requirements {/* #communication-device-requirements */}
- For motor ID setup
  - Damiao USB CAN Debugger
  - Computer running Windows

- For motor control and further setup
  - SocketCAN-compatible interface device
  - Computer running Ubuntu 22.04/24.04 or other linux with SocketCAN support
