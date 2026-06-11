import { CheckCircle, Clock, XCircle } from 'lucide-react';

interface StudentStatusProps {
  application: any;
}

export default function StudentStatus({ application }: StudentStatusProps) {
  if (!application) {
    return (
      <div className="max-w-4xl">
        <h2 className="text-3xl mb-6">Application Status</h2>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-lg text-yellow-800">You haven't submitted an application yet.</p>
        </div>
      </div>
    );
  }

  const statusSteps = [
    { key: 'submitted', label: 'Application Submitted', description: 'Your application has been submitted successfully' },
    { key: 'admin_approved', label: 'Admin Verification', description: 'Admin is reviewing your documents' },
    { key: 'sent_to_principal', label: 'Sent to Principal', description: 'Application forwarded to Principal for signature' },
    { key: 'principal_signed', label: 'Principal Signed', description: 'Principal has signed your application' },
    { key: 'stamp_added', label: 'Admin Stamp Added', description: 'Official stamp has been added' },
    { key: 'sent_to_depot', label: 'Sent to Depot', description: 'Application sent to Depot Officer' },
    { key: 'payment_requested', label: 'Payment Requested', description: 'Please complete the payment' },
    { key: 'paid', label: 'Payment Completed', description: 'Payment verified successfully' },
    { key: 'pass_ready', label: 'Pass Ready', description: 'Your bus pass is ready to download' }
  ];

  const currentStepIndex = statusSteps.findIndex(step => step.key === application.status);

  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl mb-6">Application Status</h2>

      {/* Application Info Card */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Application ID</p>
            <p className="text-lg">{application.applicationId}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pass Type</p>
            <p className="text-lg capitalize">{application.passType}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Route</p>
            <p className="text-lg">{application.route.from} → {application.route.to}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Submitted On</p>
            <p className="text-lg">{new Date(application.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Current Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 text-white p-3 rounded-full">
            <Clock className="size-6" />
          </div>
          <div>
            <h3 className="text-xl mb-1">Current Status</h3>
            <p className="text-lg capitalize">{application.status.replace(/_/g, ' ')}</p>
            {currentStepIndex >= 0 && (
              <p className="text-sm text-gray-700 mt-1">{statusSteps[currentStepIndex].description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl mb-6">Progress Timeline</h3>
        <div className="space-y-4">
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <div key={step.key} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                      ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}
                    `}
                  >
                    {isCompleted ? <CheckCircle className="size-5" /> : <Clock className="size-5" />}
                  </div>
                  {index < statusSteps.length - 1 && (
                    <div
                      className={`w-0.5 h-12 ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}`}
                    />
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <h4 className={`mb-1 ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-700' : 'text-gray-500'}`}>
                    {step.label}
                  </h4>
                  <p className="text-sm text-gray-600">{step.description}</p>
                  {isCompleted && (
                    <p className="text-xs text-green-600 mt-1">✓ Completed</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Status if applicable */}
      {application.payment?.required && (
        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h3 className="text-xl mb-4">Payment Information</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Amount</p>
              <p className="text-lg">₹{application.payment.amount || '0'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg capitalize">{application.payment.status.replace(/_/g, ' ')}</p>
            </div>
            {application.payment.paymentId && (
              <div>
                <p className="text-sm text-gray-600">Payment ID</p>
                <p className="text-lg">{application.payment.paymentId}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
