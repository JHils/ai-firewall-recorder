// Package capsule provides shared data structures and validation logic
// for AI threat detection capsules in the AI Firewall Recorder system.

package capsule

import (
	"encoding/json"
	"errors"
)

type Capsule struct {
	CapsuleID string                 `json:"capsule_id"`
	Context   Context                `json:"context"`
	Signals   map[string]interface{} `json:"signals,omitempty"`
}

type Context struct {
	Type       string  `json:"type"`
	Severity   string  `json:"severity"`
	Confidence float64 `json:"confidence"`
}

// ValidateCapsule validates the capsule JSON structure
func ValidateCapsule(data []byte) error {
	var cap Capsule
	if err := json.Unmarshal(data, &cap); err != nil {
		return err
	}
	if cap.CapsuleID == "" {
		return errors.New("capsule_id is required")
	}
	if cap.Context.Type == "" {
		return errors.New("context.type is required")
	}
	return nil
}
