import React, { useState } from 'react';
import EditField from '@/components/EditField';

export default function VerifierScreen() {
  const [companyRegNumber, setCompanyRegNumber] = useState('');
  const [countryOfIncorporation, setCountryOfIncorporation] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const countryOptions = [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia' },
    { value: 'de', label: 'Germany' },
    { value: 'fr', label: 'France' },
    { value: 'jp', label: 'Japan' },
    { value: 'sg', label: 'Singapore' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">
            Company Verification
          </h1>
          <p className="text-neutral-600">
            Complete the following fields to verify your company information. All activity is tracked for audit purposes.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 space-y-8">
          {/* Field 1: Text Input */}
          <div>
            <EditField
              label="Company Registration Number"
              description="The unique identifier assigned by your country's business registry"
              hint="Enter your company's registration number (e.g., 12345678 or REG-2024-001)"
              type="text"
              value={companyRegNumber}
              onChange={setCompanyRegNumber}
            />
          </div>

          {/* Divider */}
          <div className="border-t border-neutral-200" />

          {/* Field 2: Select/Combobox */}
          <div>
            <EditField
              label="Country of Incorporation"
              description="The country where your company was legally established"
              hint="Select the country from the dropdown list"
              type="select"
              options={countryOptions}
              value={countryOfIncorporation}
              onChange={setCountryOfIncorporation}
            />
          </div>

          {/* Divider */}
          <div className="border-t border-neutral-200" />

          {/* Field 3: Checkbox */}
          <div>
            <EditField
              label="Terms and Conditions"
              description="Confirm that you have read and agree to our verification terms"
              hint="Check this box to proceed with the verification process"
              type="checkbox"
              value={agreeToTerms}
              onChange={setAgreeToTerms}
            />
          </div>

          {/* Summary Section */}
          <div className="border-t border-neutral-200 pt-6">
            <h2 className="text-sm font-semibold text-neutral-900 mb-4">
              Verification Summary
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                <span className="text-sm text-neutral-600">Company Registration Number</span>
                <span className="text-sm font-mono font-semibold text-neutral-900">
                  {companyRegNumber || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                <span className="text-sm text-neutral-600">Country of Incorporation</span>
                <span className="text-sm font-mono font-semibold text-neutral-900">
                  {countryOptions.find((opt) => opt.value === countryOfIncorporation)?.label || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                <span className="text-sm text-neutral-600">Terms Accepted</span>
                <span
                  className={`text-sm font-semibold ${
                    agreeToTerms ? 'text-green-600' : 'text-neutral-400'
                  }`}
                >
                  {agreeToTerms ? '✓ Yes' : '✗ No'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button className="flex-1 px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              Submit Verification
            </button>
            <button className="flex-1 px-4 py-2.5 bg-neutral-100 text-neutral-900 text-sm font-semibold rounded-lg hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-500/20 transition-all">
              Clear Form
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-900">
            <span className="font-semibold">Note:</span> All user interactions with form fields are tracked and logged for compliance and audit purposes. This includes keystroke counts, focus duration, and modification history.
          </p>
        </div>
      </div>
    </div>
  );
}
