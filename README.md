# CollabEngines Mobile

The iOS and Android companion surface for CollabEngines decision-built AI employees and agents.

## Product purpose

The mobile product keeps review and accountability close to the people responsible for the outcome. Its first workflows are:

- review evidence, authority boundaries and unresolved gaps;
- approve or reject a bounded action;
- capture evidence from the field;
- escalate uncertainty;
- monitor changes that require a decision to be reopened.

The mobile app is not an autonomous replacement for accountable people. It is a controlled review, approval and evidence surface connected to CollabEngines and Solarascope decision infrastructure.

## Current status

This repository contains a first Expo/React Native product scaffold and prototype review surface. Authentication, API connectivity, secure storage, push notifications, deep links, offline reconciliation, device testing and App Store/Google Play release are not yet verified.

The evidence-backed implementation and release gates are recorded in [`docs/MOBILE_IMPLEMENTATION_PLAN.md`](docs/MOBILE_IMPLEMENTATION_PLAN.md). This branch does not enable production connectivity or publish a store build.

## Build sequence

1. Define the authenticated API contract with the CollabEngines web product.
2. Add workspace, employee/agent and decision-record models.
3. Implement secure sign-in, device storage and approval audit events.
4. Add push notifications and deep links for approvals and escalations.
5. Add offline evidence capture with duplicate-safe synchronisation.
6. Test iOS and Android on real devices.
7. Complete privacy, terms, support, crash reporting and store submission review.

## Commercial role

Mobile is an expansion and retention surface, not the first product promise. The web journey remains the primary discovery, configuration and purchase path until the mobile workflow is verified end to end.
