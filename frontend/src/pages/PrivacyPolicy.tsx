import { useEffect } from "react";
import { useCanonical } from "../useCanonical";

export default function PrivacyPolicy() {
  useCanonical("/privacy");
  useEffect(() => {
    document.title = "Privacy Policy";
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-4xl font-bold text-gray-900">Privacy Policy</h1>

        <div className="prose prose-lg max-w-none">
          <p><strong>Last Updated:</strong> June 2026</p>

          <h2>Introduction</h2>
          <p>Welcome to Note Cleaner (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;).</p>
          <p>
            Note Cleaner is a browser extension designed to transform messy text into clean,
            structured, and professionally formatted content. This Privacy Policy explains what
            information is processed when you use the extension and how that information is handled.
          </p>
          <p>By using Note Cleaner, you agree to the practices described in this Privacy Policy.</p>

          <h2>Information We Process</h2>
          <h3>User-Provided Text</h3>
          <p>When you use the formatting feature, the extension processes text that you intentionally submit for formatting.</p>
          <p>This may include:</p>
          <ul>
            <li>Notes</li>
            <li>Emails</li>
            <li>Meeting notes</li>
            <li>Task lists</li>
            <li>Work chats</li>
            <li>Social media drafts</li>
            <li>Other text content you choose to format</li>
          </ul>
          <p>The extension only processes content that you explicitly submit.</p>

          <h2>How We Use Information</h2>
          <p>The submitted text is used solely to:</p>
          <ul>
            <li>Format and organize content</li>
            <li>Improve readability and structure</li>
            <li>Generate the requested output</li>
            <li>Provide the extension&apos;s core functionality</li>
          </ul>
          <p>We do not use submitted content for advertising purposes.</p>

          <h2>AI Processing</h2>
          <p>
            To provide formatting services, submitted text may be securely transmitted to our backend
            infrastructure and processed using third-party AI providers.
          </p>
          <p>The information is used only to generate the requested formatting output.</p>

          <h2>Data Storage</h2>
          <h3>Local Browser Storage</h3>
          <p>Note Cleaner may store certain information locally within your browser to support core functionality and improve the user experience.</p>
          <p>Locally stored information may include:</p>
          <ul>
            <li>Saved notes</li>
            <li>Formatting history</li>
            <li>User preferences</li>
            <li>Settings</li>
            <li>Recent formatting results</li>
          </ul>
          <p>This information is stored on your device using browser-provided storage mechanisms and remains under your control.</p>

          <h3>Server Storage</h3>
          <p>We do not permanently store user-submitted content on our servers.</p>
          <p>
            Text submitted for formatting may be temporarily processed in memory or logged for technical
            troubleshooting purposes and is deleted within a reasonable period unless otherwise required
            for security, legal, or operational purposes.
          </p>

          <h2>Analytics</h2>
          <p>We may collect anonymous technical information such as:</p>
          <ul>
            <li>Extension version</li>
            <li>Error reports</li>
            <li>Feature usage statistics</li>
            <li>Performance metrics</li>
          </ul>
          <p>This information helps improve the reliability and performance of the extension.</p>
          <p>We do not collect browsing history.</p>

          <h2>Information We Do Not Collect</h2>
          <p>We do not intentionally collect:</p>
          <ul>
            <li>Passwords</li>
            <li>Credit card information</li>
            <li>Banking information</li>
            <li>Browsing history</li>
            <li>Keystrokes outside submitted text</li>
            <li>Personal messages that are not intentionally submitted for formatting</li>
          </ul>

          <h2>Clipboard Access</h2>
          <p>
            If clipboard functionality is enabled, Note Cleaner may copy formatted content to your clipboard
            when you explicitly request it.
          </p>
          <p>The extension does not monitor clipboard contents in the background.</p>

          <h2>Data Sharing</h2>
          <p>We do not sell personal information.</p>
          <p>Information may be shared only with service providers necessary to operate the extension, including:</p>
          <ul>
            <li>Cloud hosting providers</li>
            <li>AI processing providers</li>
            <li>Infrastructure and monitoring providers</li>
          </ul>
          <p>Such providers process information solely to deliver the requested service.</p>

          <h2>Security</h2>
          <p>
            We use reasonable administrative, technical, and organizational safeguards to protect information
            during transmission and processing.
          </p>
          <p>However, no method of electronic transmission or storage is completely secure, and we cannot guarantee absolute security.</p>

          <h2>Children&apos;s Privacy</h2>
          <p>Note Cleaner is not intended for children under the age of 13.</p>
          <p>We do not knowingly collect information from children.</p>

          <h2>Changes to This Privacy Policy</h2>
          <p>We may update this Privacy Policy from time to time.</p>
          <p>
            If we make material changes to how information is collected, processed, stored, or shared,
            we will update this Privacy Policy and revise the &quot;Last Updated&quot; date above.
          </p>

          <h2>Your Control Over Data</h2>
          <p>You may remove locally stored information at any time by:</p>
          <ul>
            <li>Deleting notes within the extension</li>
            <li>Clearing the extension&apos;s stored data through your browser settings</li>
            <li>Uninstalling the extension</li>
          </ul>
          <p>Removing the extension may also remove locally stored extension data, depending on your browser&apos;s behavior.</p>

          <h2>Contact Information</h2>
          <p>If you have questions about this Privacy Policy, please contact:</p>
          <p><strong>Email:</strong> <a href="mailto:paveltrush019@gmail.com">paveltrush019@gmail.com</a></p>
        </div>
      </div>
    </div>
  );
}